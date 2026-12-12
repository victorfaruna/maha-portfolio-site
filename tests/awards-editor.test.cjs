/* eslint-disable @typescript-eslint/no-require-imports -- Node test runner fixture. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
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

const { defaultAwardsContent } = load('src/app/awards/content.ts');
const schema = load('src/lib/awards-content.ts', {
  '@/app/awards/content': { defaultAwardsContent },
  './home-content': load('src/lib/home-content.ts'),
});

function fixture(authorized) {
  const activity = [];
  const action = load('src/app/actions/awards.ts', {
    '@/lib/admin-session': { isAdminSession: async () => authorized },
    '@/lib/awards-content': schema,
    '@/lib/awards-storage': { AWARDS_CONTENT_TAG: 'published-awards-page-v2', writeAwardsContent: async value => activity.push(value) },
    'next/cache': { updateTag: tag => activity.push(tag), revalidatePath: route => activity.push(route) },
  });
  return { ...action, activity };
}

function submission(content) {
  const form = new FormData();
  form.set('content', JSON.stringify(content));
  return form;
}

test('Awards & Fellowships defaults include the new award alongside the existing entries', () => {
  assert.deepEqual(schema.parseAwardsContent(defaultAwardsContent), defaultAwardsContent);
  const { recognition, fellowships } = defaultAwardsContent;
  assert.equal(1 + recognition.featured.length + recognition.items.length + fellowships.featured.length + fellowships.items.length, 12);
  assert.match(recognition.lead.href, /sheshapes\.ai/);
  assert.deepEqual(fellowships.featured.map(entry => entry.image.fit), ['contain', 'contain']);
});

test('older saved awards receive the List Awards photo and retain their edited content', () => {
  const saved = structuredClone(defaultAwardsContent);
  delete saved.recognition.featured;
  saved.recognition.lead.location = 'Saved ceremony venue';
  const migrated = schema.parseAwardsContent(saved);
  assert.equal(migrated.recognition.lead.location, 'Saved ceremony venue');
  assert.deepEqual(migrated.recognition.featured, defaultAwardsContent.recognition.featured);
  assert.deepEqual(migrated.fellowships, saved.fellowships);
  saved.recognition.featured = [];
  assert.deepEqual(schema.parseAwardsContent(saved).recognition.featured, []);
});

test('awards validation rejects unsafe links, incomplete sources, duplicate IDs and invalid photo settings', () => {
  const content = structuredClone(defaultAwardsContent);
  content.recognition.lead.href = 'javascript:alert(1)';
  assert.throws(() => schema.parseAwardsContent(content), /Winner profile link/);
  content.recognition.lead.href = '';
  assert.throws(() => schema.parseAwardsContent(content), /source link fields for the featured award/);
  content.recognition.lead.linkLabel = '';
  content.fellowships.featured[0].image.fit = 'stretch';
  assert.throws(() => schema.parseAwardsContent(content), /image fit/);
  content.fellowships.featured[0].image.fit = 'contain';
  content.hero.portraitFocus = '101';
  assert.throws(() => schema.parseAwardsContent(content), /Portrait crop focus/);
  content.hero.portraitFocus = '50';
  content.recognition.items[1].id = content.recognition.items[0].id;
  assert.throws(() => schema.parseAwardsContent(content), /duplicate entries/);
});

test('the Awards action saves the edited document and revalidates the public page', async () => {
  const context = fixture(true);
  const content = structuredClone(defaultAwardsContent);
  content.recognition.lead.location = 'Updated venue';
  content.recognition.featured[0].image.alt = 'Updated award photo description';
  content.fellowships.items.reverse();
  assert.deepEqual(await context.saveAwardsContent({}, submission(content)), { saved: true });
  assert.deepEqual(context.activity, [content, 'published-awards-page-v2', '/awards']);
});

test('anonymous requests cannot save Awards & Fellowships', async () => {
  const context = fixture(false);
  assert.match((await context.saveAwardsContent({}, submission(defaultAwardsContent))).error, /Sign in/);
  assert.deepEqual(context.activity, []);
});

test('the dashboard marks Awards & Fellowships Editable and omits the removed Work With Me placeholder', () => {
  const { dashboardPages, dashboardSite } = load('src/app/dashboard/navigation.ts');
  assert.equal(dashboardPages.find(page => page.href === '/dashboard/awards').status, 'editable');
  assert.ok(![...dashboardPages, ...dashboardSite].some(page => page.href === '/dashboard/work'));
});
