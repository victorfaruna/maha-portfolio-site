const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const filename = path.resolve(__dirname, '../src/lib/login-request.ts');
const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const moduleUnderTest = { exports: {} };
new Function('exports', code)(moduleUnderTest.exports);
const { submitLoginRequest } = moduleUnderTest.exports;

test('a failed sign-in request produces a recoverable connection message', async () => {
  for (const message of ['Failed to fetch', 'fetch failed', 'NetworkError when attempting to fetch resource.', 'Load failed']) {
    const state = await submitLoginRequest(async () => { throw new TypeError(message); }, undefined, new FormData());
    assert.match(state.error, /Unable to connect/);
    assert.match(state.error, /try signing in again/);
  }
});

test('an interrupted request can be retried successfully', async () => {
  const form = new FormData();
  form.set('email', 'admin@example.test');
  const interrupted = await submitLoginRequest(async () => { throw new DOMException('Request interrupted', 'AbortError'); }, undefined, form);
  assert.match(interrupted.error, /Unable to connect/);
  const response = { error: 'Invalid email or password.' };
  const retried = await submitLoginRequest(async (previousState, submittedForm) => {
    assert.equal(previousState, interrupted);
    assert.equal(submittedForm, form);
    return response;
  }, interrupted, form);
  assert.equal(retried, response);
});

test('server validation messages are preserved', async () => {
  const response = { error: 'Email and password are required.' };
  assert.equal(await submitLoginRequest(async () => response, undefined, new FormData()), response);
});

test('successful sign-in redirects are rethrown for Next.js to handle', async () => {
  const redirect = Object.assign(new Error('NEXT_REDIRECT'), { digest: 'NEXT_REDIRECT;replace;/dashboard;303;' });
  await assert.rejects(submitLoginRequest(async () => { throw redirect; }, undefined, new FormData()), error => error === redirect);
});

test('programming errors are not misreported as connectivity failures', async () => {
  const failure = new TypeError('Cannot read properties of undefined');
  await assert.rejects(submitLoginRequest(async () => { throw failure; }, undefined, new FormData()), error => error === failure);
});
