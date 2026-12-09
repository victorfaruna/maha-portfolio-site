/* eslint-disable @typescript-eslint/no-require-imports -- Node test runner fixture. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function load(file, dependencies = {}) {
  const source = readFileSync(path.resolve(__dirname, '..', file), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const loaded = { exports: {} };
  new Function('require', 'exports', compiled)(name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name), loaded.exports);
  return loaded.exports;
}

const { defaultAboutContent } = load('src/lib/about-defaults.ts');
const schema = load('src/lib/about-content.ts', { './home-content': load('src/lib/home-content.ts') });

function fixture(authorized) {
  const activity = [];
  const action = load('src/app/actions/about.ts', {
    '@/lib/admin-session': { isAdminSession: async () => authorized },
    '@/lib/about-content': schema,
    '@/lib/about-storage': { ABOUT_CONTENT_TAG: 'published-about-page', writeAboutContent: async value => activity.push(value) },
    'next/cache': { updateTag: tag => activity.push(tag), revalidatePath: route => activity.push(route) },
  });
  return { ...action, activity };
}

function submission(content) {
  const form = new FormData();
  form.set('content', JSON.stringify(content));
  return form;
}

test('About defaults preserve the biography, timeline, existing local photos, and education', () => {
  assert.deepEqual(schema.parseAboutContent(defaultAboutContent), defaultAboutContent);
  assert.match(defaultAboutContent.bio.body, /عاشقة من إفريقيا/);
  assert.equal(defaultAboutContent.journey.milestones.length, 13);
  assert.equal(defaultAboutContent.academia.entries.length, 9);
  const { hero, bio, journey, academia } = defaultAboutContent;
  const photos = [hero, bio.books, ...journey.introductoryPhotos, ...journey.gallery, ...journey.milestones.flatMap(item => item.photos), academia.photo];
  assert.equal(photos.length, 34);
  for (const photo of photos) assert.ok(existsSync(path.resolve(__dirname, `../public${photo.src}`)), photo.src);
});

test('About validation rejects unsafe URLs, invalid crop values, and duplicate milestones', () => {
  const content = structuredClone(defaultAboutContent);
  content.hero.src = 'javascript:alert(1)';
  assert.throws(() => schema.parseAboutContent(content), /Hero photo must use an HTTPS URL/);
  content.hero.src = defaultAboutContent.hero.src;
  content.hero.focus = '101';
  assert.throws(() => schema.parseAboutContent(content), /crop focus must be from 0 to 100/);
  content.hero.focus = '50';
  content.journey.milestones[1].id = content.journey.milestones[0].id;
  assert.throws(() => schema.parseAboutContent(content), /duplicate entries/);
});

test('the About action publishes the edited document and revalidates the About URL', async () => {
  const context = fixture(true);
  const content = structuredClone(defaultAboutContent);
  content.journey.milestones.reverse();
  content.academia.entries.pop();
  assert.deepEqual(await context.saveAboutContent({}, submission(content)), { saved: true });
  assert.deepEqual(context.activity, [content, 'published-about-page', '/about']);
});

test('anonymous requests cannot publish the About page', async () => {
  const context = fixture(false);
  assert.match((await context.saveAboutContent({}, submission(defaultAboutContent))).error, /Sign in/);
  assert.deepEqual(context.activity, []);
});

test('Home and About stay Editable when another page is completed', () => {
  const { dashboardPages } = load('src/app/dashboard/navigation.ts');
  assert.deepEqual(dashboardPages.slice(0, 2).map(({ label, status }) => [label, status]), [
    ['Home', 'editable'], ['About', 'editable'],
  ]);
});
