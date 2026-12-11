/* eslint-disable @typescript-eslint/no-require-imports -- Node test runner loads this CommonJS fixture directly. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');

const filename = path.resolve(__dirname, '../src/components/sections/Navbar.tsx');
const source = fs.readFileSync(filename, 'utf8');
const compiled = ts.transpileModule(source, {
  fileName: filename,
  compilerOptions: {jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true},
  reportDiagnostics: true,
});
assert.equal((compiled.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(path.dirname(filename));
const originalRequire = loaded.require.bind(loaded);
loaded.require = id => {
  if (id === 'react') return {...React, useState: () => [false, () => {}], useEffect() {}, useId: () => 'site-menu', useRef: () => ({current: null})};
  if (id === 'next/navigation') return {usePathname: () => '/in-action'};
  if (id === '@/lib/utils') return {cn: (...args) => args.filter(Boolean).join(' ')};
  if (id.endsWith('.module.css')) return new Proxy({}, { get: (_, key) => key === '__esModule' ? false : String(key) });
  return originalRequire(id);
};
loaded._compile(compiled.outputText, filename);

function descendants(root) {
  const elements = [];
  function visit(element) {
    if (!React.isValidElement(element)) return;
    elements.push(element);
    React.Children.forEach(element.props.children, visit);
  }
  visit(root);
  return elements;
}

function tree(props) {
  return descendants(loaded.exports.Navbar(props));
}

function mobileLinks(elements) {
  const nav = elements.find(element => element.props['aria-label'] === 'Mobile navigation');
  return descendants(nav).filter(element => element.props.href);
}

test('mobile menu defaults to the site’s Arial font on pages without a font override', () => {
  const elements = tree();
  const links = mobileLinks(elements);
  assert.equal(links.length, 8);
  assert.ok(links.every(element => element.props.className.includes('font-sans') && !element.props.className.includes('font-serif')));
  const css = fs.readFileSync(path.resolve(__dirname, '../src/app/globals.css'), 'utf8');
  assert.match(css, /--font-sans:\s*Arial,\s*sans-serif/);
});

test('existing explicit Arial overrides still work and menu links retain their close handlers', () => {
  const elements = tree({solid: true, mobileMenuFont: 'sans'});
  const links = mobileLinks(elements);
  assert.ok(links.every(element => element.props.className.includes('font-sans') && typeof element.props.onClick === 'function'));
  assert.ok(elements.some(element => element.props['aria-label'] === 'Open menu'));
  assert.ok(elements.some(element => element.props['aria-label'] === 'Close menu'));
});

test('logo is 15% smaller below lg and returns to full size on desktop', () => {
  const logo = tree().find(element => element.props.alt === 'Maha Jouini Logo');
  assert.equal(logo.props.src, '/images/logo.png');
  assert.match(logo.props.className, /\bscale-\[0\.85\]/);
  assert.match(logo.props.className, /\blg:scale-100\b/);
  assert.match(logo.props.className, /\borigin-left\b/);
});

test('the desktop navigation has space for eight links and retains the logo layout box', () => {
  const elements = tree();
  const desktopNav = elements.find(element => element.props['aria-label'] === 'Main navigation');
  assert.match(desktopNav.props.className, /\bxl:flex\b/);
  const logoLink = elements.find(element => element.props.href === '/' && element.props.className?.includes('lg:w-96'));
  for (const size of ['w-48', 'h-24', 'sm:w-64', 'sm:h-32', 'md:w-80', 'md:h-40', 'lg:w-96', 'lg:h-48']) {
    assert.ok(logoLink.props.className.split(' ').includes(size), size);
  }
  const desktopLinks = [];
  function visit(element) {
    if (!React.isValidElement(element)) return;
    if (element.props.href) desktopLinks.push(element);
    React.Children.forEach(element.props.children, visit);
  }
  visit(desktopNav);
  assert.equal(desktopLinks.length, 8);
  assert.ok(desktopLinks.every(link => link.props.className.includes('whitespace-nowrap') && link.props.className.includes('text-white')));
});

test('In Action and AI Solutions are standalone links in both menus', () => {
  for (const [href, label] of [['/in-action', 'In Action'], ['/ai-solutions', 'AI Solutions']]) {
    const links = tree().filter(element => element.props.href === href);
    assert.equal(links.length, 2);
    assert.equal(links[0].props.children, label);
    assert.equal(links[1].props.children[0].props.children, label);
  }
});

test('the mobile menu identifies the current page and is controlled by the hamburger button', () => {
  const elements = tree();
  const opener = elements.find(element => element.props['aria-label'] === 'Open menu');
  const drawer = elements.find(element => element.type === 'dialog');
  const current = mobileLinks(elements).filter(element => element.props['aria-current']);
  assert.equal(opener.props['aria-controls'], drawer.props.id);
  assert.equal(opener.props['aria-haspopup'], 'dialog');
  assert.deepEqual(current.map(link => [link.props.href, link.props['aria-current']]), [['/in-action', 'page']]);
});
