const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function setup({ authorized = true, failedTable, missingConfig = false } = {}) {
  const calls = [];
  const counts = { publications: 7, video: 4, press: 9, testimonials: 3 };
  const recent = [{ id: 'publication-1', title: 'Responsible AI', category: 'Policy Brief', updated_at: '2026-10-01T12:00:00Z' }];
  let clientCalls = 0;
  const mocks = {
    'server-only': {},
    '@/lib/admin-session': { async requireAdminSession() { if (!authorized) throw new Error('unauthorized'); } },
    '@/lib/supabase/server': { createServerClient() {
      clientCalls++;
      if (missingConfig) throw new Error('Missing configuration');
      return { from(table) {
        const query = { table };
        return {
          select(fields, options) { query.fields = fields; query.head = options?.head; return this; },
          eq(field, value) { query.filter = [field, value]; return this; },
          order(field, options) { query.order = [field, options.ascending]; return this; },
          limit(value) { query.limit = value; return this; },
          async abortSignal(signal) {
            assert.ok(signal instanceof AbortSignal);
            calls.push(query);
            if (table === failedTable) throw new Error('Storage unavailable');
            return { count: counts[query.filter?.[1] || table], data: query.head ? null : recent, error: null };
          },
        };
      } };
    } },
  };
  const filename = path.resolve(__dirname, '../src/lib/dashboard-overview.ts');
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)(name => {
    assert.ok(Object.hasOwn(mocks, name), 'Unexpected dependency: ' + name);
    return mocks[name];
  }, module, module.exports);
  return { getData: module.exports.getDashboardOverview, calls, recent, clientCalls: () => clientCalls };
}

test('overview returns actual collection counts and the four most recently updated publications', async () => {
  const context = setup();
  const result = await context.getData();
  assert.deepEqual(result, { publications: 7, videos: 4, press: 9, testimonials: 3, recentPublications: context.recent });
  assert.ok(context.calls.every(call => call.table !== 'books'));
  assert.deepEqual(context.calls.find(call => call.limit), { table: 'publications', fields: 'id,title,category,updated_at', head: undefined, order: ['updated_at', false], limit: 4 });
  assert.ok(context.calls.some(call => call.table === 'speaking_items' && call.head && call.filter[1] === 'video'));
  assert.ok(context.calls.some(call => call.table === 'speaking_items' && call.head && call.filter[1] === 'press'));
});

test('a collection failure shows an unavailable total and preserves the remaining counts', async () => {
  const result = await setup({ failedTable: 'testimonials' }).getData();
  assert.equal(result.testimonials, null);
  assert.equal(result.publications, 7);
  assert.equal(result.videos, 4);
});

test('missing configuration produces unavailable data rather than fabricated zero counts', async () => {
  const result = await setup({ missingConfig: true }).getData();
  assert.ok(Object.values(result).every(value => value === null));
});

test('overview requires an admin session before accessing the privileged database client', async () => {
  const context = setup({ authorized: false });
  await assert.rejects(context.getData(), /unauthorized/);
  assert.equal(context.clientCalls(), 0);
  assert.equal(context.calls.length, 0);
});
