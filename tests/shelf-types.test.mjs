import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const javascript = ts.transpileModule(readFileSync(new URL('../src/utils/shelf-types.ts', import.meta.url), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;

test('the shared preview cycles two search images without losing selection or pause labels', () => {
  const f = fixture({ count: 2 });
  f.component.dataset.sequenceLabel = 'search demo';
  f.show(true);
  f.tick();
  assert.equal(f.cards[1].dataset.active, 'true');
  f.tick();
  assert.equal(f.cards[0].dataset.active, 'true');
  f.click(f.pause);
  assert.equal(f.pause.getAttribute('aria-label'), 'Resume search demo');
  assert.equal(f.timers.size, 0);
  f.click(f.pause);
  assert.equal(f.pause.getAttribute('aria-label'), 'Pause search demo');
  assert.equal(f.timers.size, 1);
});

function fixture({ reduced = false, count = 9, sequenceDelay } = {}) {
  const timers = new Map();
  let now = 0,
    scheduledDelay;
  let nextId = 0,
    visibility,
    disconnected = false;
  class Element extends EventTarget {
    dataset = {};
    attributes = new Map();
    isConnected = true;
    focusVisible = false;
    setAttribute(key, value) {
      this.attributes.set(key, value);
    }
    getAttribute(key) {
      return this.attributes.get(key);
    }
    closest() {
      return this;
    }
    hasAttribute(key) {
      return this.attributes.has(key);
    }
    focus() {
      document.activeElement = this;
      this.focusVisible = true;
    }
    matches() {
      return this.focusVisible;
    }
  }
  const cards = Array.from({ length: count }, () => new Element());
  const dots = cards.map((_, index) => {
    const dot = new Element();
    dot.dataset.shelfType = String(index);
    return dot;
  });
  const pause = new Element(),
    status = new Element();
  pause.setAttribute('data-shelf-type-pause', '');
  class HTMLElement extends Element {
    style = { setProperty() {} };
    querySelectorAll(selector) {
      return selector === '.shelf-scene' ? cards : dots;
    }
    querySelector(selector) {
      return selector === '[data-shelf-type-pause]' ? pause : status;
    }
    contains(element) {
      return element === this || [...dots, pause].includes(element);
    }
  }
  const document = new EventTarget();
  document.hidden = false;
  document.activeElement = null;
  const motion = new EventTarget();
  motion.matches = reduced;
  class IntersectionObserver {
    constructor(callback) {
      visibility = callback;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  }
  const context = {
    exports: {},
    HTMLElement,
    Element,
    document,
    IntersectionObserver,
    AbortController,
    queueMicrotask,
    Date: { now: () => now },
    matchMedia: () => motion,
    window: {
      devicePixelRatio: 2,
      addEventListener() {},
      setTimeout(callback, delay) {
        scheduledDelay = delay;
        timers.set(++nextId, callback);
        return nextId;
      },
      clearTimeout(id) {
        timers.delete(id);
      },
    },
  };
  vm.runInNewContext(javascript, context);
  const component = new context.exports.ShelfTypeSelector();
  if (sequenceDelay !== undefined) component.dataset.sequenceDelay = String(sequenceDelay);
  component.connectedCallback();
  function emit(target, type, values = {}) {
    const event = new Event(type);
    for (const [key, value] of Object.entries(values)) Object.defineProperty(event, key, { value });
    target.dispatchEvent(event);
  }
  return {
    component,
    cards,
    dots,
    pause,
    status,
    document,
    timers,
    advance(milliseconds) {
      now += milliseconds;
    },
    delay() {
      return scheduledDelay;
    },
    show(value) {
      visibility([{ isIntersecting: value }]);
    },
    tick() {
      const pending = [...timers.values()];
      timers.clear();
      pending.forEach((callback) => callback());
    },
    click(target) {
      emit(component, 'click', { target });
    },
    key(key, index = 0) {
      emit(component, 'keydown', { key, target: dots[index] });
    },
    hover(value) {
      emit(component, value ? 'pointerenter' : 'pointerleave', { pointerType: 'mouse' });
    },
    hidden(value) {
      document.hidden = value;
      emit(document, 'visibilitychange');
    },
    motion(value) {
      motion.matches = value;
      emit(motion, 'change');
    },
    focus(index) {
      document.activeElement = dots[index];
      dots[index].focusVisible = true;
      emit(component, 'focusin');
    },
    async blur() {
      document.activeElement = null;
      emit(component, 'focusout');
      await Promise.resolve();
    },
    disconnect() {
      component.isConnected = false;
      component.disconnectedCallback();
      return disconnected && !timers.size;
    },
  };
}

test('shelves cycle only when visible and wrap after the ninth shelf', () => {
  const f = fixture();
  assert.equal(f.timers.size, 0);
  f.show(true);
  for (let index = 1; index <= 9; index++) {
    f.tick();
    assert.equal(f.component.dataset.activeShelf, String(index % 9));
  }
  f.show(false);
  assert.equal(f.timers.size, 0);
  assert.ok(f.disconnect());
});

test('the faster settings cycle honours its delay and preserves the remaining time when paused', () => {
  const f = fixture({ count: 11, sequenceDelay: 1600 });
  f.show(true);
  assert.equal(f.delay(), 1600);
  f.advance(400);
  f.hover(true);
  f.advance(5000);
  f.hover(false);
  assert.equal(f.delay(), 1200);
  f.tick();
  assert.equal(f.component.dataset.activeShelf, '1');
  assert.equal(f.delay(), 1600);
  f.show(false);
  assert.equal(f.timers.size, 0);
  f.disconnect();
});

test('invalid or excessively short cycles keep the readable shelf default', () => {
  for (const sequenceDelay of [0, 100, -1, 'invalid']) {
    const f = fixture({ sequenceDelay });
    f.show(true);
    assert.equal(f.delay(), 6500);
    f.disconnect();
  }
});

test('source buttons select the requested shelf and keep inactive links out of keyboard navigation', () => {
  const f = fixture();
  f.click(f.dots[2]);
  assert.equal(f.status.textContent, 'Showing shelf example.');
  f.cards.forEach((card, index) => {
    assert.equal(card.inert, index !== 2);
    assert.equal(card.getAttribute('aria-hidden'), String(index !== 2));
    assert.equal(f.dots[index].getAttribute('aria-pressed'), String(index === 2));
  });
  f.disconnect();
});

test('explicit pause persists through visibility changes and resumes on request', () => {
  const f = fixture();
  f.show(true);
  assert.equal(f.component.dataset.running, 'true');
  f.click(f.pause);
  assert.equal(f.component.dataset.running, 'false');
  f.show(false);
  f.show(true);
  assert.equal(f.timers.size, 0);
  assert.equal(f.pause.getAttribute('aria-label'), 'Resume shelf examples');
  f.click(f.pause);
  assert.equal(f.component.dataset.running, 'true');
  f.tick();
  assert.equal(f.component.dataset.activeShelf, '1');
  f.disconnect();
});

test('hover and keyboard focus give visitors time to read', async () => {
  const f = fixture();
  f.show(true);
  f.hover(true);
  assert.equal(f.timers.size, 0);
  f.hover(false);
  f.focus(0);
  assert.equal(f.timers.size, 0);
  await f.blur();
  assert.equal(f.timers.size, 1);
  f.disconnect();
});

test('hover and explicit pause preserve the countdown until resumed or a new source is selected', () => {
  const f = fixture();
  f.show(true);
  const cycle = f.component.dataset.cycle;
  f.advance(2000);
  f.hover(true);
  f.advance(10000);
  f.hover(false);
  assert.equal(f.delay(), 4500);
  assert.equal(f.component.dataset.cycle, cycle);
  f.advance(500);
  f.click(f.pause);
  f.advance(10000);
  f.click(f.pause);
  assert.equal(f.delay(), 4000);
  f.click(f.dots[2]);
  assert.equal(f.delay(), 6500);
  assert.notEqual(f.component.dataset.cycle, cycle);
  f.disconnect();
});

test('reduced motion and hidden tabs stop rotation; navigation removes scheduled work', () => {
  const f = fixture({ reduced: true });
  f.show(true);
  assert.equal(f.timers.size, 0);
  f.click(f.dots[3]);
  assert.equal(f.component.dataset.activeShelf, '3');
  f.motion(false);
  f.hidden(true);
  assert.equal(f.timers.size, 0);
  f.hidden(false);
  assert.equal(f.timers.size, 1);
  assert.ok(f.disconnect());
  f.motion(true);
  f.motion(false);
  assert.equal(f.timers.size, 0);
});

test('arrow keys wrap between shelf types and Home/End select the endpoints', () => {
  const f = fixture({ reduced: true });
  f.key('ArrowLeft');
  assert.equal(f.component.dataset.activeShelf, '8');
  assert.equal(f.document.activeElement, f.dots[8]);
  f.key('ArrowRight', 8);
  assert.equal(f.component.dataset.activeShelf, '0');
  f.key('End');
  assert.equal(f.component.dataset.activeShelf, '8');
  f.key('Home', 8);
  assert.equal(f.component.dataset.activeShelf, '0');
  assert.equal(f.timers.size, 0);
  f.disconnect();
});
