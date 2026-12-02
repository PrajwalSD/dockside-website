import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

// Exercise the shipped component script, including its navigation cleanup and async play races.
const source = readFileSync(new URL('../src/components/common/FeatureRecording.astro', import.meta.url), 'utf8');
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1];
const javascript = ts.transpileModule(script, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
const flush = () => new Promise((resolve) => setImmediate(resolve));

function fixture({ reduced = false } = {}) {
  const button = new EventTarget();
  button.attributes = new Map();
  button.setAttribute = (key, value) => button.attributes.set(key, value);
  const video = new EventTarget();
  Object.assign(video, { paused: true, currentTime: 3, muted: false, playCalls: 0, pendingPlay: null, failure: null });
  video.play = () => {
    video.playCalls++;
    if (video.failure) return Promise.reject(video.failure);
    if (video.pendingPlay) return video.pendingPlay;
    video.paused = false;
    video.dispatchEvent(new Event('play'));
    return Promise.resolve();
  };
  video.pause = () => {
    video.paused = true;
    video.dispatchEvent(new Event('pause'));
  };
  const document = new EventTarget();
  document.hidden = false;
  const motion = new EventTarget();
  motion.matches = reduced;
  const observers = [];
  class HTMLElement extends EventTarget {
    isConnected = true;
    dataset = { label: 'Actual shelf recording' };
    querySelector(selector) {
      return selector === 'video' ? video : button;
    }
  }
  class IntersectionObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      observers.push(this);
    }
    observe() {}
    disconnect() {
      this.disconnected = true;
    }
    show(ratio) {
      this.callback([{ isIntersecting: ratio > 0, intersectionRatio: ratio }]);
    }
  }
  const definitions = new Map();
  const context = vm.createContext({
    HTMLElement,
    IntersectionObserver,
    document,
    AbortController,
    DOMException,
    window: { matchMedia: () => motion },
    customElements: { get: (key) => definitions.get(key), define: (key, value) => definitions.set(key, value) },
  });
  vm.runInContext(javascript, context);
  const component = new (definitions.get('feature-recording'))();
  component.connectedCallback();
  return {
    component,
    video,
    button,
    document,
    motion,
    show: (ratio) => observers.at(-1).show(ratio),
    click: () => button.dispatchEvent(new Event('click')),
    hidePage(hidden) {
      document.hidden = hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    },
    reduce(value) {
      motion.matches = value;
      motion.dispatchEvent(new Event('change'));
    },
    disconnect() {
      component.isConnected = false;
      component.disconnectedCallback();
      return observers.at(-1).disconnected;
    },
  };
}

test('poster stays unloaded off-screen; visible recordings play silently and pause when leaving', async () => {
  const f = fixture();
  assert.equal(f.video.playCalls, 0);
  f.show(0.2);
  assert.equal(f.video.playCalls, 0);
  f.show(0.6);
  await flush();
  assert.equal(f.video.paused, false);
  assert.equal(f.video.muted, true);
  assert.equal(f.video.defaultMuted, true);
  assert.equal(f.button.attributes.get('aria-pressed'), 'true');
  f.show(0);
  assert.equal(f.video.paused, true);
  assert.equal(f.video.currentTime, 3);
  f.disconnect();
});

test('click-to-pause persists across scrolling; clicking again resumes', async () => {
  const f = fixture();
  f.show(1);
  f.click();
  f.show(0);
  f.show(1);
  await flush();
  assert.equal(f.video.paused, true);
  assert.match(f.button.attributes.get('aria-label'), /^Play recording:/);
  f.click();
  await flush();
  assert.equal(f.video.paused, false);
  f.disconnect();
});

test('reduced motion keeps the poster; explicit play is allowed and preference changes stop playback', async () => {
  const f = fixture({ reduced: true });
  f.show(1);
  assert.equal(f.video.playCalls, 0);
  f.click();
  await flush();
  assert.equal(f.video.paused, false);
  f.reduce(true);
  assert.equal(f.video.paused, true);
  f.reduce(false);
  await flush();
  assert.equal(f.video.paused, false);
  f.disconnect();
});

test('hidden tabs pause; visible tabs resume only videos still in view', async () => {
  const f = fixture();
  f.show(1);
  f.hidePage(true);
  assert.equal(f.video.paused, true);
  f.hidePage(false);
  await flush();
  assert.equal(f.video.paused, false);
  f.show(0);
  f.hidePage(true);
  f.hidePage(false);
  assert.equal(f.video.paused, true);
  f.disconnect();
});

test('a delayed play result cannot restart a recording after scrolling away', async () => {
  const f = fixture();
  let finish;
  f.video.pendingPlay = new Promise((resolve) => {
    finish = resolve;
  });
  f.show(1);
  f.show(0);
  f.video.paused = false; // Simulate a browser completing an already-requested play operation.
  finish();
  await flush();
  assert.equal(f.video.paused, true);
  f.disconnect();
});

test('navigation disconnects observation, pauses playback, and removes document listeners', async () => {
  const f = fixture();
  f.show(1);
  assert.equal(f.disconnect(), true);
  assert.equal(f.video.paused, true);
  const requests = f.video.playCalls;
  f.hidePage(true);
  f.hidePage(false);
  f.reduce(false);
  await flush();
  assert.equal(f.video.playCalls, requests);
});

test('blocked autoplay stays still without retries; a click can opt in', async () => {
  const f = fixture();
  f.video.failure = new DOMException('Autoplay blocked', 'NotAllowedError');
  f.show(1);
  await flush();
  const requests = f.video.playCalls;
  f.show(0);
  f.show(1);
  assert.equal(f.video.playCalls, requests);
  assert.equal(f.video.paused, true);
  f.video.failure = null;
  f.click();
  await flush();
  assert.equal(f.video.paused, false);
  f.disconnect();
});

test('recordings use inline muted loops with no native control bar', () => {
  const videoTag = source.match(/<video\s[\s\S]*?>/)[0];
  assert.doesNotMatch(videoTag, /\bcontrols\b|\bautoplay\b/);
  for (const attribute of ['muted', 'loop', 'playsinline', 'disablepictureinpicture', 'disableremoteplayback']) {
    assert.match(videoTag, new RegExp(`\\b${attribute}\\b`, 'i'));
  }
  assert.match(videoTag, /preload="none"/);
  assert.match(source, /<button\s+type="button"/);
});
