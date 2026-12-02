import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';

const component = readFileSync(new URL('../src/components/VimeoAutoplayOnVisible.astro', import.meta.url), 'utf8');
const script = component.match(/<script is:inline>([\s\S]*?)<\/script>/)[1];
const flush = () => new Promise((resolve) => setImmediate(resolve));

async function fixture({ reduced = false, qualityFailure = false } = {}) {
  const iframe = { dataset: { vimeoPlaylist: '1179381932,1179382783' }, isConnected: true, closest: () => null };
  const document = new EventTarget();
  document.hidden = false;
  document.querySelectorAll = () => (iframe.isConnected ? [iframe] : []);
  const motion = new EventTarget();
  motion.matches = reduced;
  const window = new EventTarget();
  const players = [];
  const observers = [];

  class Player {
    constructor() {
      this.paused = true;
      this.loop = true;
      this.loads = [];
      this.handlers = new Map();
      players.push(this);
    }
    getQualities() {
      return Promise.resolve([{ id: '720p' }, { id: '1080p' }, { id: '2160p' }]);
    }
    setQuality(value) {
      if (qualityFailure) return Promise.reject(new Error('Quality unavailable'));
      this.quality = value;
      return Promise.resolve(value);
    }
    setMuted(value) {
      this.muted = value;
      return Promise.resolve(value);
    }
    setLoop(value) {
      this.loop = value;
      return Promise.resolve(value);
    }
    play() {
      this.playCalls = (this.playCalls || 0) + 1;
      return Promise.resolve(this.pendingPlay).then(() => {
        this.paused = false;
      });
    }
    pause() {
      this.paused = true;
      return Promise.resolve();
    }
    loadVideo(id) {
      this.loads.push(id);
      return Promise.resolve(this.pendingLoad).then(() => {
        this.video = id;
        this.paused = true;
      });
    }
    on(event, callback) {
      this.handlers.set(event, callback);
    }
    off(event) {
      this.handlers.delete(event);
    }
    destroy() {
      this.destroyed = true;
      return Promise.resolve();
    }
    end() {
      if (!this.loop) {
        this.paused = true;
        this.handlers.get('ended')?.();
      }
    }
  }
  class IntersectionObserver {
    constructor(callback) {
      this.callback = callback;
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
  Object.assign(window, { innerWidth: 1280, Vimeo: { Player }, matchMedia: () => motion });
  vm.runInContext(script, vm.createContext({ window, document, IntersectionObserver, Map, Number, Promise }));
  await flush();
  const observer = observers[0];
  return {
    player: players[0],
    players,
    iframe,
    document,
    observer,
    show: (ratio) => observer.show(ratio),
    hidePage(hidden) {
      document.hidden = hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    },
    reduce(value) {
      motion.matches = value;
      motion.dispatchEvent(new Event('change'));
    },
    dispose() {
      iframe.isConnected = false;
      document.dispatchEvent(new Event('astro:before-swap'));
    },
  };
}

test('feature clips play in order and repeat the sequence without single-clip looping', async () => {
  const f = await fixture();
  f.show(1);
  await flush();
  assert.equal(f.player.loop, false);
  assert.equal(f.player.muted, true);
  assert.equal(f.player.paused, false);
  f.player.end();
  await flush();
  assert.deepEqual(f.player.loads, [1179382783]);
  assert.equal(f.iframe.dataset.vimeoActive, '1179382783');
  assert.equal(f.player.paused, false);
  f.player.end();
  await flush();
  assert.deepEqual(f.player.loads, [1179382783, 1179381932]);
  assert.equal(f.iframe.dataset.vimeoActive, '1179381932');
});

test('a clip loaded after scrolling away stays paused', async () => {
  const f = await fixture();
  f.show(1);
  await flush();
  let finish;
  f.player.pendingLoad = new Promise((resolve) => {
    finish = resolve;
  });
  f.player.end();
  f.show(0);
  finish();
  await flush();
  assert.equal(f.player.paused, true);
  assert.equal(f.iframe.dataset.vimeoActive, '1179382783');
  f.show(1);
  await flush();
  assert.equal(f.player.paused, false);
});

test('the final encoded frame advances once without waiting for a missing end event', async () => {
  const f = await fixture();
  f.show(1);
  await flush();
  const progress = f.player.handlers.get('timeupdate');
  progress({ seconds: 37, duration: 37.724666 });
  progress({ seconds: 0, duration: 0 });
  assert.deepEqual(f.player.loads, []);
  progress({ seconds: 37.667116, duration: 37.724666 });
  f.player.end();
  await flush();
  assert.deepEqual(f.player.loads, [1179382783]);
  assert.equal(f.player.paused, false);
});

test('a delayed play cannot continue after the page becomes hidden', async () => {
  const f = await fixture();
  let finish;
  f.player.pendingPlay = new Promise((resolve) => {
    finish = resolve;
  });
  f.show(1);
  await flush();
  f.hidePage(true);
  finish();
  await flush();
  assert.equal(f.player.paused, true);
});

test('an end event off-screen defers loading the next clip until it is visible', async () => {
  const f = await fixture();
  f.show(1);
  await flush();
  f.show(0);
  f.player.end();
  await flush();
  assert.deepEqual(f.player.loads, []);
  f.show(1);
  await flush();
  assert.deepEqual(f.player.loads, [1179382783]);
});

test('reduced-motion changes pause and resume visible playback', async () => {
  const f = await fixture({ reduced: true });
  f.show(1);
  await flush();
  assert.equal(f.player.paused, true);
  f.reduce(false);
  await flush();
  assert.equal(f.player.paused, false);
  f.reduce(true);
  await flush();
  assert.equal(f.player.paused, true);
});

test('navigation disposes observers and handlers and ignores late clip loads', async () => {
  const f = await fixture();
  f.show(1);
  await flush();
  let finish;
  f.player.pendingLoad = new Promise((resolve) => {
    finish = resolve;
  });
  f.player.end();
  f.dispose();
  finish();
  await flush();
  assert.equal(f.observer.disconnected, true);
  assert.equal(f.player.destroyed, true);
  assert.equal(f.player.handlers.size, 0);
  assert.equal(f.iframe.dataset.vimeoActive, '1179381932');
});

test('repeated page setup does not create duplicate players', async () => {
  const f = await fixture();
  f.document.dispatchEvent(new Event('astro:page-load'));
  f.document.dispatchEvent(new Event('astro:after-swap'));
  await flush();
  assert.equal(f.players.length, 1);
});

test('desktop demos select the available 4K stream and reapply quality after changing clips', async () => {
  const f = await fixture();
  f.show(1);
  await flush();
  assert.equal(f.player.quality, '2160p');
  assert.equal(f.iframe.dataset.vimeoQuality, '2160p');
  f.player.quality = 'auto';
  f.player.end();
  await flush();
  assert.equal(f.player.quality, '2160p');
});

test('an unavailable quality setting does not prevent playback', async () => {
  const f = await fixture({ qualityFailure: true });
  f.show(1);
  await flush();
  assert.equal(f.player.paused, false);
});
