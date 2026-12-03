import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setMaxListeners } from 'node:events';

const javascript = ts.transpileModule(
  readFileSync(new URL('../src/utils/shelf-materials.ts', import.meta.url), 'utf8'),
  {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }
).outputText;

function fixture() {
  class Node extends EventTarget {}
  class Button extends Node {
    attributes = new Map();
    tabIndex = -1;
    setAttribute(key, value) {
      this.attributes.set(key, value);
    }
    getAttribute(key) {
      return this.attributes.get(key);
    }
    matches() {
      return false;
    }
    focus() {
      this.dispatchEvent(new Event('focus'));
    }
  }
  const buttons = Array.from({ length: 13 }, (_, i) => {
    const button = new Button();
    button.setAttribute('aria-label', `Preview material ${i + 1}`);
    return button;
  });
  const previews = buttons.map(() => ({
    dataset: {},
    image: { complete: true, naturalWidth: 1158, decode: () => Promise.resolve() },
    querySelector() {
      return this.image;
    },
  }));
  const status = { textContent: '' };
  class HTMLElement extends Node {
    isConnected = true;
    querySelectorAll(selector) {
      return selector === '[data-material]' ? buttons : previews;
    }
    querySelector() {
      return status;
    }
    contains(element) {
      return buttons.includes(element);
    }
  }
  class Controller extends AbortController {
    constructor() {
      super();
      setMaxListeners(0, this.signal);
    }
  }
  const context = { exports: {}, HTMLElement, Node, AbortController: Controller };
  vm.runInNewContext(javascript, context);
  const element = new context.exports.ShelfMaterialsPreview();
  element.connectedCallback();
  const fire = (target, name, props = {}) =>
    target.dispatchEvent(Object.assign(new Event(name, { cancelable: true }), props));
  const active = () => previews.flatMap((p, i) => (p.dataset.active === 'true' ? [i] : []));
  return { element, buttons, previews, fire, active };
}

test('material hover reveals one whole shelf and restores the montage on leaving', () => {
  const f = fixture();
  assert.deepEqual(f.active(), []);
  f.fire(f.buttons[3], 'pointerenter', { pointerType: 'mouse' });
  assert.deepEqual(f.active(), [3]);
  f.fire(f.buttons[9], 'pointerenter', { pointerType: 'mouse' });
  assert.deepEqual(f.active(), [9]);
  f.fire(f.element, 'pointerleave');
  assert.deepEqual(f.active(), []);
});

test('keyboard navigation wraps, retains one tab stop and Escape restores the overview', () => {
  const f = fixture();
  f.buttons[0].focus();
  f.fire(f.buttons[0], 'keydown', { key: 'ArrowLeft' });
  assert.deepEqual(f.active(), [12]);
  assert.equal(f.buttons.filter((b) => b.tabIndex === 0).length, 1);
  f.fire(f.buttons[12], 'keydown', { key: 'Escape' });
  assert.deepEqual(f.active(), []);
});

test('touch taps toggle the preview and reconnecting does not duplicate listeners', () => {
  const f = fixture();
  f.element.connectedCallback();
  f.fire(f.buttons[4], 'pointerenter', { pointerType: 'touch' });
  assert.deepEqual(f.active(), []);
  f.fire(f.buttons[4], 'click');
  assert.deepEqual(f.active(), [4]);
  f.fire(f.buttons[4], 'click');
  assert.deepEqual(f.active(), []);
});

test('late image decoding cannot reopen a preview after pointer exit or disconnection', async () => {
  const f = fixture();
  let resolve;
  f.previews[2].image.complete = false;
  f.previews[2].image.decode = () =>
    new Promise((done) => {
      resolve = done;
    });
  f.fire(f.buttons[2], 'pointerenter', { pointerType: 'mouse' });
  f.fire(f.element, 'pointerleave');
  resolve();
  await Promise.resolve();
  assert.deepEqual(f.active(), []);
  f.fire(f.buttons[2], 'pointerenter', { pointerType: 'mouse' });
  f.element.disconnectedCallback();
  resolve();
  await Promise.resolve();
  assert.deepEqual(f.active(), []);
});
