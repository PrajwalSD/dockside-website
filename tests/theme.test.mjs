import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const source = readFileSync(new URL('../src/components/common/BasicScripts.astro', import.meta.url), 'utf8');
const themeScript = source.slice(source.indexOf('  if (window.basic_script)'), source.indexOf('  let pageEvents;'));

function fixture(dark, override) {
  const classes = new Set();
  const media = new EventTarget();
  media.matches = dark;
  const root = {
    classList: { add: (v) => classes.add(v), remove: (v) => classes.delete(v) },
    style: {},
  };
  const window = { matchMedia: () => media, __docksideThemeOverride: override };
  const metas = [
    {
      setAttribute(_name, value) {
        this.content = value;
      },
    },
    {
      setAttribute(_name, value) {
        this.content = value;
      },
    },
  ];
  // An old persisted selection must not suppress system-theme changes.
  vm.runInNewContext(`(() => { ${themeScript} })()`, {
    defaultTheme: 'system',
    window,
    document: { documentElement: root, querySelectorAll: () => metas },
    localStorage: { theme: 'dark' },
  });
  return {
    root,
    classes,
    window,
    metas,
    change(value) {
      media.matches = value;
      media.dispatchEvent(new Event('change'));
    },
  };
}

test('initial theme follows both light and dark system preferences', () => {
  const light = fixture(false);
  assert.equal(light.classes.has('dark'), false);
  assert.equal(light.root.style.colorScheme, 'light');
  const dark = fixture(true);
  assert.equal(dark.classes.has('dark'), true);
  assert.equal(dark.root.style.colorScheme, 'dark');
});
test('a live system change switches the page in both directions', () => {
  const f = fixture(false);
  f.change(true);
  assert.equal(f.classes.has('dark'), true);
  f.change(false);
  assert.equal(f.classes.has('dark'), false);
});
test('manual selection survives navigation but the next system change resumes automatic mode', () => {
  const f = fixture(false, 'dark');
  assert.equal(f.classes.has('dark'), true);
  f.change(false);
  assert.equal(f.classes.has('dark'), false);
  assert.equal(f.window.__docksideThemeOverride, undefined);
});
test('browser chrome follows the selected page theme as well as system changes', () => {
  const f = fixture(false, 'dark');
  assert.ok(f.metas.every((meta) => meta.content === '#0b082b'));
  f.change(false);
  assert.ok(f.metas.every((meta) => meta.content === '#efe9fa'));
});
