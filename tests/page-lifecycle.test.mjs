import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/components/common/BasicScripts.astro', import.meta.url), 'utf8');
const script = source.match(/<script is:inline define:vars[^>]*>([\s\S]*?)<\/script>/)[1];

function fixture() {
  class Element extends EventTarget {
    dataset = {};
    style = {};
    attributes = new Map();
    classes = new Set();
    classList = {
      add: (...names) => names.forEach((name) => this.classes.add(name)),
      remove: (...names) => names.forEach((name) => this.classes.delete(name)),
      contains: (name) => this.classes.has(name),
      toggle: (name, value) => (value ? this.classes.add(name) : this.classes.delete(name)),
    };
    setAttribute(name, value) {
      this.attributes.set(name, value);
    }
    getAttribute(name) {
      return this.attributes.get(name);
    }
    hasAttribute(name) {
      return this.attributes.has(name);
    }
    removeAttribute(name) {
      this.attributes.delete(name);
    }
    closest() {
      return null;
    }
    querySelector() {
      return menu;
    }
  }
  const theme = new Element(),
    menu = new Element(),
    header = new Element();
  const reveal = new Element(),
    surface = new Element(),
    legacy = new Element();
  const document = new EventTarget();
  document.readyState = 'loading';
  document.hidden = false;
  document.documentElement = new Element();
  document.body = new Element();
  document.getElementById = () => header;
  document.querySelector = (selector) => (selector.includes('toggle-menu') ? menu : header);
  document.querySelectorAll = (selector) => {
    if (selector.includes('data-reveal')) return [reveal];
    if (selector.includes('data-motion-surface')) return [surface];
    if (selector.includes('class*=')) return [legacy];
    if (selector.includes('toggle-color')) return [theme];
    if (selector.includes('toggle-menu')) return [menu];
    return [];
  };
  const media = new Map();
  const window = new EventTarget();
  window.matchMedia = (query) => {
    if (!media.has(query)) {
      const match = new EventTarget();
      match.matches = false;
      media.set(query, match);
    }
    return media.get(query);
  };
  const frames = new Map();
  window.requestAnimationFrame = (callback) => {
    frames.set(1, callback);
    return 1;
  };
  window.cancelAnimationFrame = (id) => frames.delete(id);
  window.scrollY = 0;
  const observers = [];
  class IntersectionObserver {
    targets = new Set();
    disconnected = false;
    constructor(callback) {
      this.callback = callback;
      observers.push(this);
    }
    observe(target) {
      this.targets.add(target);
    }
    unobserve(target) {
      this.targets.delete(target);
    }
    disconnect() {
      this.disconnected = true;
      this.targets.clear();
    }
    enter(target, isIntersecting) {
      this.callback([{ target, isIntersecting, intersectionRatio: isIntersecting ? 1 : 0 }]);
    }
  }
  const context = vm.createContext({ window, document, IntersectionObserver, AbortController, defaultTheme: 'system' });
  const run = () => vm.runInContext(`(function () {${script}\n})();`, context);
  run();
  return {
    document,
    window,
    theme,
    menu,
    header,
    reveal,
    surface,
    legacy,
    frames,
    observers,
    media,
    run,
    emit: (target, type) => target.dispatchEvent(new Event(type)),
    newBody: () => {
      document.body = new Element();
    },
  };
}

test('theme and menu controls work at DOM ready before media finishes loading', () => {
  const f = fixture();
  f.emit(f.document, 'DOMContentLoaded');
  f.emit(f.theme, 'click');
  assert.ok(f.document.documentElement.classList.contains('dark'));
  f.emit(f.menu, 'click');
  assert.equal(f.menu.getAttribute('aria-expanded'), 'true');
  f.run(); // Astro may encounter the inline script again.
  f.emit(f.theme, 'click');
  assert.ok(!f.document.documentElement.classList.contains('dark'));
});

test('Astro navigation disconnects observers and pending frames without duplicating page initialisation', () => {
  const f = fixture();
  f.emit(f.document, 'DOMContentLoaded');
  assert.equal(f.observers.length, 3);
  f.emit(f.document, 'astro:page-load');
  assert.equal(f.observers.length, 3);
  f.emit(f.document, 'scroll');
  assert.equal(f.frames.size, 1);
  f.emit(f.document, 'astro:before-swap');
  assert.ok(f.observers.every((observer) => observer.disconnected));
  assert.equal(f.frames.size, 0);
  f.newBody();
  f.emit(f.document, 'astro:after-swap');
  f.emit(f.document, 'astro:page-load');
  assert.equal(f.observers.length, 6);
  f.emit(f.theme, 'click');
  assert.ok(f.document.documentElement.classList.contains('dark'));
});

test('continuous decoration runs only in view and pauses for hidden tabs and reduced motion', () => {
  const f = fixture();
  f.emit(f.document, 'DOMContentLoaded');
  const observer = f.observers.find((item) => item.targets.has(f.surface));
  observer.enter(f.surface, false);
  assert.equal(f.surface.dataset.motionRunning, 'false');
  observer.enter(f.surface, true);
  assert.equal(f.surface.dataset.motionRunning, 'true');
  f.document.hidden = true;
  f.emit(f.document, 'visibilitychange');
  assert.equal(f.surface.dataset.motionRunning, 'false');
  f.document.hidden = false;
  f.emit(f.document, 'visibilitychange');
  assert.equal(f.surface.dataset.motionRunning, 'true');
  const motion = f.media.get('(prefers-reduced-motion: reduce)');
  motion.matches = true;
  f.emit(motion, 'change');
  assert.equal(f.surface.dataset.motionRunning, 'false');
  motion.matches = false;
  f.emit(motion, 'change');
  assert.equal(f.surface.dataset.motionRunning, 'true');
  observer.enter(f.surface, false);
  assert.equal(f.surface.dataset.motionRunning, 'false');
});

test('revealed content stops being observed and offscreen zero-threshold content stays hidden', () => {
  const f = fixture();
  f.emit(f.document, 'DOMContentLoaded');
  const revealObserver = f.observers.find((item) => item.targets.has(f.reveal));
  revealObserver.enter(f.reveal, true);
  assert.ok(f.reveal.classList.contains('is-visible'));
  assert.ok(!revealObserver.targets.has(f.reveal));
  const legacyObserver = f.observers.find((item) => item.targets.has(f.legacy));
  legacyObserver.enter(f.legacy, false);
  assert.ok(f.legacy.hasAttribute('no-intersect'));
  assert.ok(!f.legacy.hasAttribute('data-animated'));
});
