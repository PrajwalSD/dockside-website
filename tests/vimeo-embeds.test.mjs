import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/utils/vimeo.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;
const context = vm.createContext({ URL, exports: {} });
vm.runInContext(javascript, context);
const { vimeoDemoUrl } = context.exports;

for (const input of [
  'https://vimeo.com/1057500088',
  'https://vimeo.com/1057500088?autoplay=1&background=0&controls=1&pip=1',
  'https://player.vimeo.com/video/1179381932?controls=1',
  'https://player.vimeo.com/video/1179382783?h=private-hash&loop=0',
]) {
  test(`control-free player URL: ${input}`, () => {
    const output = vimeoDemoUrl(input);
    const url = new URL(output);
    assert.equal(url.hostname, 'player.vimeo.com');
    assert.equal((output.match(/\?/g) || []).length, 1);
    for (const [key, value] of Object.entries({
      background: '1',
      controls: '0',
      autoplay: '0',
      muted: '1',
      loop: '1',
      title: '0',
      byline: '0',
      portrait: '0',
      badge: '0',
      pip: '0',
      initial_quality: '1080p',
      min_quality: '1080p',
      quality: '1080p',
    })) {
      assert.equal(url.searchParams.get(key), value);
      assert.equal(url.searchParams.getAll(key).length, 1);
    }
    if (input.includes('h=')) assert.equal(url.searchParams.get('h'), 'private-hash');
  });
}

test('unexpected hosts are rejected', () => {
  assert.throws(() => vimeoDemoUrl('https://example.com/1234'), /Vimeo/);
});

test('playlist embeds disable single-clip looping while keeping the player control-free', () => {
  const url = new URL(vimeoDemoUrl('https://vimeo.com/1179381932', { loop: false }));
  assert.equal(url.searchParams.get('loop'), '0');
  assert.equal(url.searchParams.get('controls'), '0');
  assert.equal(url.searchParams.get('muted'), '1');
});

test('every Vimeo embed uses the shared URL helper, including the laptop intro', () => {
  const page = readFileSync(new URL('../src/pages/dockside-app.astro', import.meta.url), 'utf8');
  const hero = readFileSync(new URL('../src/components/widgets/Hero2.astro', import.meta.url), 'utf8');
  const frame = readFileSync(new URL('../src/components/common/MacBookFrame.astro', import.meta.url), 'utf8');
  assert.equal((page.match(/src=\{vimeoDemoUrl\(/g) || []).length, 1);
  assert.match(page, /data-vimeo-playlist="1179381932,1179382783"/);
  assert.match(hero, /src=\{vimeoDemoUrl\(videoUrl\)\}/);
  assert.match(hero, /data-vimeo-autoplay-on-visible/);
  assert.match(hero, /<MacBookFrame>/);
  assert.match(frame, /aspect-ratio:\s*16\s*\/\s*9/);
  assert.doesNotMatch(page + hero, /controls=1/);
});
