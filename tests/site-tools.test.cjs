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
  new Function('require', 'module', 'exports', compiled)(name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name), loaded, loaded.exports);
  return loaded.exports;
}

const contact = load('src/lib/contact.ts');
const message = { firstName: 'Amal', lastName: 'Amin', email: 'amal+contact@example.com', message: 'Hello Maha\nI have a speaking enquiry.' };

function submission(values = message) {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  return form;
}

test('the contact action stores valid messages and skips invalid or automated submissions', async () => {
  const stored = [];
  const { submitContactMessage } = load('src/app/actions/contact.ts', {
    '@/lib/contact': contact,
    '@/lib/contact-storage': { storeContactMessage: async message => stored.push(message) },
  });
  const initial = { status: 'idle', message: '' };
  assert.equal((await submitContactMessage(initial, submission({ ...message, email: 'x@example.com\nBcc:other@example.com' }))).status, 'error');
  assert.equal((await submitContactMessage(initial, submission({ ...message, message: 'a'.repeat(4001) }))).status, 'error');
  assert.equal((await submitContactMessage(initial, submission({ ...message, website: 'spam.example' }))).status, 'sent');
  assert.deepEqual(stored, []);
  assert.equal((await submitContactMessage(initial, submission({ ...message, firstName: ' Amal ' }))).status, 'sent');
  assert.deepEqual(stored, [message]);
  assert.equal(contact.contactReplyHref(message.email), 'mailto:amal%2Bcontact@example.com');
});

test('contact messages are stored separately in a private bucket and reading requires an admin session', async () => {
  const calls = [];
  const storage = { from: name => ({
    upload: async (key, content, options) => { calls.push({ name, key, content: JSON.parse(content), options }); return {}; },
    list: async () => assert.fail('A denied session accessed the inbox'),
  }) };
  const { storeContactMessage, readContactInbox } = load('src/lib/contact-storage.ts', {
    'server-only': {},
    '@/lib/admin-session': { requireAdminSession: async () => { throw new Error('Session required'); } },
    '@/lib/supabase/server': { createServerClient: () => ({ storage }) },
    './page-storage': { ensureStorageBucket: async (_storage, name, options) => calls.push({ name, options }) },
  });
  await assert.rejects(readContactInbox(1), /Session required/);
  await Promise.all([storeContactMessage(message), storeContactMessage(message)]);
  const uploads = calls.filter(call => call.key);
  assert.equal(uploads.length, 2);
  assert.notEqual(uploads[0].key, uploads[1].key);
  assert.ok(uploads.every(upload => upload.options.upsert === false && upload.name === 'contact-messages'));
  assert.ok(calls.filter(call => !call.key).every(call => call.options.public === false));
});

test('the library includes nested images from public media buckets and leaves private buckets untouched', async () => {
  const buckets = [
    { name: 'contact-messages', public: false },
    { name: 'speaking-media', public: false },
    { name: 'homepage-media', public: true },
    { name: 'publication-images', public: true },
  ];
  const calls = [];
  const storage = {
    listBuckets: async () => ({ data: buckets }),
    from: name => ({
      getPublicUrl: key => ({ data: { publicUrl: 'https://fixture.example/' + name + '/' + key } }),
      list: async prefix => {
        calls.push([name, prefix]);
        if (name === 'publication-images') return { error: new Error('Unavailable') };
        if (!prefix) return { data: [{ id: null, name: 'portraits' }, { id: 'document', name: 'text.pdf' }] };
        return { data: [{ id: 'image', name: 'headshot-6feea147-3c5d-4f23-9f3b-d1551940afb0.webp', created_at: '2026-12-09' }] };
      },
    }),
  };
  const { readMediaLibrary } = load('src/lib/media-storage.ts', {
    'server-only': {},
    '@/lib/admin-session': { requireAdminSession: async () => calls.push('admin') },
    '@/lib/supabase/server': { createServerClient: () => ({ storage }) },
    './home-storage': { HOME_MEDIA_BUCKET: 'homepage-media' },
    './media': load('src/lib/media.ts'),
  });
  assert.deepEqual(await readMediaLibrary(), {
    images: [{
      url: 'https://fixture.example/homepage-media/portraits/headshot-6feea147-3c5d-4f23-9f3b-d1551940afb0.webp',
      name: 'headshot.webp',
      source: 'Page images',
      addedAt: '2026-12-09',
    }],
    incomplete: true,
  });
  assert.deepEqual(calls, ['admin', ['homepage-media', ''], ['publication-images', ''], ['homepage-media', 'portraits']]);
});

test('Messages and Media library are active Site destinations', () => {
  const { dashboardSite } = load('src/app/dashboard/navigation.ts');
  assert.deepEqual(dashboardSite.map(({ href, status }) => [href, status]), [
    ['/dashboard/messages', 'editable'],
    ['/dashboard/media', 'editable'],
  ]);
});
