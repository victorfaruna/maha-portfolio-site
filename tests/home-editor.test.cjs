/* eslint-disable @typescript-eslint/no-require-imports -- Node test runner fixture. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function load(file, dependencies = {}) {
  const filename = path.resolve(__dirname, '..', file);
  const compiled = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const loaded = { exports: {} };
  new Function('require', 'module', 'exports', compiled)(name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name), loaded, loaded.exports);
  return loaded.exports;
}

const schema = load('src/lib/home-content.ts');

function actions(authorized = true) {
  const writes = [];
  const uploads = [];
  const invalidations = [];
  const actions = load('src/app/actions/home.ts', {
    '@/lib/admin-session': { isAdminSession: async () => authorized },
    '@/lib/home-content': schema,
    '@/lib/home-storage': {
      HOME_CONTENT_TAG: 'published-homepage',
      writeHomeContent: async content => writes.push(content),
      writeHomeImage: async (...args) => { uploads.push(args); return 'https://fixture.example/portrait.png'; },
    },
    '@/lib/testimonials': load('src/lib/testimonials.ts'),
    'next/cache': { updateTag: tag => invalidations.push(tag), revalidatePath: route => invalidations.push(route) },
  });
  return { ...actions, writes, uploads, invalidations };
}

function submission(content) {
  const form = new FormData();
  form.set('content', JSON.stringify(content));
  return form;
}

test('the existing public homepage is a valid editable document', () => {
  assert.deepEqual(schema.parseHomeContent(schema.defaultHomeContent), schema.defaultHomeContent);
  assert.equal(schema.defaultHomeContent.movement.cards.length, 4);
  assert.equal(schema.defaultHomeContent.trusted.logos.length, 4);
});

test('homepage parsing rejects unsafe URLs and duplicate item keys', () => {
  for (const value of ['javascript:alert(1)', '//example.com/photo.jpg', '/\\example.com', 'http://example.com/photo.jpg']) {
    assert.equal(schema.isHomeUrl(value, true), false, value);
  }
  const content = structuredClone(schema.defaultHomeContent);
  content.trusted.logos[1].id = content.trusted.logos[0].id;
  assert.throws(() => schema.parseHomeContent(content), /must be unique/);
});

test('publishing validates and persists the full document before refreshing the public homepage', async () => {
  const fixture = actions();
  const content = structuredClone(schema.defaultHomeContent);
  content.hero.headline = 'A new headline';
  content.movement.cards.reverse();
  content.trusted.logos.pop();
  assert.deepEqual(await fixture.saveHomeContent({}, submission(content)), { saved: true });
  assert.deepEqual(fixture.writes, [content]);
  assert.deepEqual(fixture.invalidations, ['published-homepage', '/']);
  content.vision.link = 'javascript:alert(1)';
  assert.match((await fixture.saveHomeContent({}, submission(content))).error, /Vision button link/);
  assert.equal(fixture.writes.length, 1);
});

test('only admins can publish content or upload images', async () => {
  const fixture = actions(false);
  assert.match((await fixture.saveHomeContent({}, submission(schema.defaultHomeContent))).error, /Sign in/);
  assert.match((await fixture.uploadHomeImage(new FormData())).error, /Sign in/);
  assert.deepEqual(fixture.writes, []);
  assert.deepEqual(fixture.uploads, []);
});

test('image uploads reject disguised files and return an immutable image URL for valid input', async () => {
  const fixture = actions();
  const form = new FormData();
  form.set('image', new Blob(['not a PNG'], { type: 'image/png' }), 'portrait.png');
  assert.match((await fixture.uploadHomeImage(form)).error, /valid JPG/);
  assert.deepEqual(fixture.uploads, []);
  const signature = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]);
  form.set('image', new Blob([signature], { type: 'image/png' }), 'portrait.png');
  assert.deepEqual(await fixture.uploadHomeImage(form), { url: 'https://fixture.example/portrait.png' });
  assert.match(fixture.uploads[0][0], /^portrait-[a-f0-9-]+\.png$/);
  assert.deepEqual(fixture.uploads[0][1], signature);
});
