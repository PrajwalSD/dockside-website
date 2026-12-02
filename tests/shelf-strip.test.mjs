import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const source = readFileSync(new URL('../src/utils/shelf-strip.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;

function fixture({ reduced = false } = {}) {
  let now = 0,
    id = 0,
    visibility;
  const frames = new Map(),
    timers = new Map();
  class Element extends EventTarget {
    dataset = {};
    attributes = new Map();
    isConnected = true;
    focusVisible = false;
    hovered = false;
    style = { setProperty() {} };
    matches(selector) {
      return selector === ':focus-visible' ? this.focusVisible : this.hovered;
    }
    setAttribute(key, value) {
      this.attributes.set(key, value);
    }
    getAttribute(key) {
      return this.attributes.get(key);
    }
    hasAttribute(key) {
      return this.attributes.has(key);
    }
    closest(selector) {
      return selector === '.shelf-sources' ? (this.sourceRail ?? null) : this;
    }
    scrollIntoView() {}
  }
  const viewport = new Element(),
    track = new Element(),
    group = new Element(),
    status = new Element();
  const sourceRail = {
    clientWidth: 300,
    scrollWidth: 900,
    scrollLeft: 0,
    getBoundingClientRect: () => ({ left: 0, right: 300 }),
    scrollTo({ left }) {
      this.scrollLeft = left;
    },
  };
  const cards = Array.from({ length: 9 }, (_, index) => {
    const card = new Element();
    card.dataset.shelfId = 'shelf-' + index;
    card.querySelector = () => ({ naturalWidth: 950 });
    return card;
  });
  const buttons = cards.map((_, index) => {
    const b = new Element();
    b.dataset.shelfIndex = String(index);
    b.textContent = 'Shelf ' + index;
    b.sourceRail = sourceRail;
    b.getBoundingClientRect = () => ({
      left: index * 100 - sourceRail.scrollLeft,
      right: index * 100 + 100 - sourceRail.scrollLeft,
      width: 100,
    });
    return b;
  });
  const pause = new Element();
  pause.setAttribute('data-shelf-pause', '');
  class HTMLElement extends Element {
    querySelector(selector) {
      return selector === '.shelf-strip'
        ? viewport
        : selector === '.shelf-track'
          ? track
          : selector.includes('data-primary')
            ? group
            : status;
    }
    querySelectorAll(selector) {
      return selector.includes('data-primary') ? cards : buttons;
    }
    contains(element) {
      return element === this || [viewport, pause, ...buttons].includes(element);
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
    disconnect() {}
  }
  class ResizeObserver {
    observe() {}
    disconnect() {}
  }
  const context = {
    exports: {},
    HTMLElement,
    Element,
    document,
    IntersectionObserver,
    ResizeObserver,
    AbortController,
    queueMicrotask,
    getComputedStyle: (e) =>
      e === cards[0]
        ? { width: '384' }
        : e === viewport
          ? { width: '1000' }
          : { columnGap: '24', paddingLeft: '0', paddingRight: '24' },
    performance: { now: () => now },
    requestAnimationFrame: (callback) => {
      frames.set(++id, callback);
      return id;
    },
    cancelAnimationFrame: (frame) => frames.delete(frame),
    window: {
      devicePixelRatio: 1,
      matchMedia: (query) => (query.includes('reduced') ? motion : new EventTarget()),
      setTimeout: (callback, delay) => {
        timers.set(++id, { callback, due: now + delay });
        return id;
      },
      clearTimeout: (timer) => timers.delete(timer),
    },
  };
  vm.runInNewContext(javascript, context);
  const component = new context.exports.ShelfScreenshotStrip();
  component.connectedCallback();
  const emit = (target, type, values = {}) => {
    const event = new Event(type);
    for (const [key, value] of Object.entries(values)) Object.defineProperty(event, key, { value });
    target.dispatchEvent(event);
  };
  return {
    component,
    track,
    viewport,
    buttons,
    pause,
    sourceRail,
    document,
    show(visible) {
      visibility([{ isIntersecting: visible }]);
    },
    advance(ms) {
      const end = now + ms;
      while (now < end) {
        now = Math.min(end, now + 50);
        for (const [key, timer] of [...timers])
          if (timer.due <= now) {
            timers.delete(key);
            timer.callback();
          }
        const pending = [...frames.values()];
        frames.clear();
        pending.forEach((callback) => callback(now));
      }
    },
    mouseSelect(index) {
      document.activeElement = buttons[index];
      emit(component, 'pointerenter', { pointerType: 'mouse' });
      emit(component, 'pointerdown');
      emit(component, 'focusin');
      emit(component, 'click', { target: buttons[index] });
    },
    keyboardFocus() {
      viewport.focusVisible = true;
      document.activeElement = viewport;
      emit(component, 'focusin');
    },
    async blur() {
      document.activeElement = null;
      emit(component, 'focusout');
      await Promise.resolve();
    },
    hover(value) {
      emit(viewport, value ? 'pointerenter' : 'pointerleave', { pointerType: 'mouse' });
    },
    togglePause() {
      emit(component, 'click', { target: pause });
    },
    hidden(value) {
      document.hidden = value;
      emit(document, 'visibilitychange');
    },
    position() {
      return Number(track.style.transform.match(/translate3d\((-?[\d.]+)/)[1]);
    },
    disconnect() {
      component.isConnected = false;
      component.disconnectedCallback();
      return frames.size + timers.size;
    },
  };
}

test('visible shelves scroll slowly by default and stop outside the viewport', () => {
  const f = fixture();
  f.show(true);
  const start = f.position();
  f.advance(1000);
  assert.ok(Math.abs(f.position() - start) >= 12);
  f.show(false);
  const stopped = f.position();
  f.advance(2000);
  assert.equal(f.position(), stopped);
  f.disconnect();
});

test('mouse selection resumes auto-scroll after the reading pause even while the button remains focused', () => {
  const f = fixture();
  f.show(true);
  f.mouseSelect(3);
  f.advance(1000);
  const settled = f.position();
  f.advance(4000);
  assert.equal(f.position(), settled);
  f.advance(2000);
  assert.ok(Math.abs(f.position() - settled) >= 12);
  assert.equal(f.document.activeElement, f.buttons[3]);
  f.disconnect();
});

test('keyboard focus pauses automatic motion until focus leaves', async () => {
  const f = fixture();
  f.show(true);
  f.keyboardFocus();
  const start = f.position();
  f.advance(8000);
  assert.equal(f.position(), start);
  await f.blur();
  f.advance(1000);
  assert.ok(Math.abs(f.position() - start) >= 12);
  f.disconnect();
});

test('hovering a screenshot pauses the strip and leaving resumes it', () => {
  const f = fixture();
  f.show(true);
  f.hover(true);
  const start = f.position();
  f.advance(2000);
  assert.equal(f.position(), start);
  f.hover(false);
  f.advance(1000);
  assert.ok(Math.abs(f.position() - start) >= 12);
  f.disconnect();
});

test('reduced motion and hidden documents stay still; disconnect cancels scheduled work', () => {
  const reduced = fixture({ reduced: true });
  reduced.show(true);
  const start = reduced.position();
  reduced.advance(8000);
  assert.equal(reduced.position(), start);
  reduced.disconnect();
  const f = fixture();
  f.show(true);
  f.hidden(true);
  const paused = f.position();
  f.advance(1000);
  assert.equal(f.position(), paused);
  f.hidden(false);
  f.advance(1000);
  assert.notEqual(f.position(), paused);
  f.mouseSelect(2);
  assert.equal(f.disconnect(), 0);
});

test('the scrolling source bar brings a selected tab into view without scrolling the page', () => {
  const f = fixture();
  f.show(true);
  f.mouseSelect(8);
  assert.ok(f.sourceRail.scrollLeft >= 600);
  assert.equal(f.buttons[8].getAttribute('aria-pressed'), 'true');
  f.disconnect();
});

test('feature scrolling can be paused explicitly, retains manual navigation, and resumes on request', () => {
  const f = fixture();
  f.show(true);
  f.togglePause();
  const stopped = f.position();
  f.advance(8000);
  assert.equal(f.position(), stopped);
  assert.equal(f.pause.getAttribute('aria-pressed'), 'true');
  f.mouseSelect(3);
  f.advance(1000);
  assert.notEqual(f.position(), stopped);
  const selected = f.position();
  f.advance(6000);
  assert.equal(f.position(), selected);
  f.togglePause();
  f.advance(1000);
  assert.notEqual(f.position(), selected);
  f.disconnect();
});
