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

const { defaultAiSolutionsContent } = load('src/app/ai-solutions/content.ts');
const schema = load('src/lib/ai-solutions-content.ts', { './home-content': load('src/lib/home-content.ts') });

function fixture(authorized) {
  const activity = [];
  const action = load('src/app/actions/ai-solutions.ts', {
    '@/lib/admin-session': { isAdminSession: async () => authorized },
    '@/lib/ai-solutions-content': schema,
    '@/lib/ai-solutions-storage': { AI_SOLUTIONS_CONTENT_TAG: 'published-ai-solutions-page', writeAiSolutionsContent: async value => activity.push(value) },
    'next/cache': { updateTag: tag => activity.push(tag), revalidatePath: route => activity.push(route) },
  });
  return { ...action, activity };
}

function submission(content) {
  const form = new FormData();
  form.set('content', JSON.stringify(content));
  return form;
}

test('existing AI Solutions content round-trips with the same anchors and In Action gallery', () => {
  assert.deepEqual(schema.parseAiSolutionsContent(defaultAiSolutionsContent), defaultAiSolutionsContent);
  assert.deepEqual(defaultAiSolutionsContent.initiatives.map(item => item.id), ['chifaa', 'hikma', 'carthage']);
  assert.equal(defaultAiSolutionsContent.inAction.photos.length, 5);
});

test('saved In Action photos using the original JFIF paths resolve to JPEG files', () => {
  const content = structuredClone(defaultAiSolutionsContent);
  const photos = content.inAction.photos;
  photos[1].src = photos[1].src.replace(/\.jpeg$/, '.jfif');
  photos[2].src = photos[2].src.replaceAll(' ', '%20').replace(/\.jpeg$/, '.jfif');
  photos[3].src = 'https://example.com/other.jfif';

  const saved = schema.parseAiSolutionsContent(content).inAction.photos;
  assert.equal(saved[1].src, defaultAiSolutionsContent.inAction.photos[1].src);
  assert.equal(saved[2].src, defaultAiSolutionsContent.inAction.photos[2].src.replaceAll(' ', '%20'));
  assert.equal(saved[3].src, photos[3].src);
});

test('AI Solutions rejects unsafe links, colliding anchors, and invalid photo layouts', () => {
  const content = structuredClone(defaultAiSolutionsContent);
  content.closing.ctaHref = 'javascript:alert(1)';
  assert.throws(() => schema.parseAiSolutionsContent(content), /Closing button destination/);
  content.closing.ctaHref = '/work';
  content.initiatives[0].id = 'in-action';
  assert.throws(() => schema.parseAiSolutionsContent(content), /conflicts with a page section/);
  content.initiatives[0].id = 'chifaa';
  content.inAction.photos[0].layout = 'invalid';
  assert.throws(() => schema.parseAiSolutionsContent(content), /photo layout/);
});

test('publishing AI Solutions persists service, initiative, and photo edits before revalidating the page', async () => {
  const context = fixture(true);
  const content = structuredClone(defaultAiSolutionsContent);
  content.services[0].title = 'New service title';
  content.initiatives.reverse();
  content.inAction.photos.pop();
  assert.deepEqual(await context.saveAiSolutionsContent({}, submission(content)), { saved: true });
  assert.deepEqual(context.activity, [content, 'published-ai-solutions-page', '/ai-solutions']);
});

test('unauthenticated requests cannot publish AI Solutions', async () => {
  const context = fixture(false);
  assert.match((await context.saveAiSolutionsContent({}, submission(defaultAiSolutionsContent))).error, /Sign in/);
  assert.deepEqual(context.activity, []);
});

test('AI Solutions and In Action have separate dashboard editors', () => {
  const { dashboardPages } = load('src/app/dashboard/navigation.ts');
  const aiSolutions = dashboardPages.find(page => page.href === '/dashboard/ai-solutions');
  const inAction = dashboardPages.find(page => page.href === '/dashboard/in-action');
  assert.equal(aiSolutions.status, 'editable');
  assert.equal(aiSolutions.children, undefined);
  assert.equal(inAction.label, 'In Action');
  assert.equal(inAction.status, 'editable');
});

test('the standalone In Action page keeps the saved introductory copy and promotes the first photo to the hero', () => {
  const { migrateInActionSection } = load('src/app/in-action/content.ts', { '@/app/ai-solutions/content': { defaultAiSolutionsContent } });
  const section = structuredClone(defaultAiSolutionsContent.inAction);
  section.paragraphs[0] = 'Maha’s saved introduction';
  const page = migrateInActionSection(section);
  assert.equal(page.paragraphs[0], section.paragraphs[0]);
  assert.deepEqual(page.hero, { src: section.photos[0].src, alt: section.photos[0].alt });
  assert.deepEqual(page.photos, section.photos.slice(1));
  assert.deepEqual(schema.parseInActionContent(page), page);
  assert.equal(migrateInActionSection({ ...section, photos: [] }).hero.src, page.hero.src);
});
