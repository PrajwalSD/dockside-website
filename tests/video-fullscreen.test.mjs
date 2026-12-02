import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const code = ts.transpileModule(readFileSync(new URL('../src/utils/video-fullscreen.ts', import.meta.url), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;
const context = { exports: {}, URL };
vm.runInNewContext(code, context);
const { fullscreenVideoUrl } = context.exports;

test('Vimeo fullscreen enables interactive playback and preserves the clip and quality', () => {
  const source = 'https://player.vimeo.com/video/1057500088?h=secret&background=1&controls=0&muted=1&quality=1080p';
  const result = new URL(fullscreenVideoUrl(source));
  assert.equal(result.pathname, '/video/1057500088');
  for (const [key, value] of Object.entries({
    h: 'secret',
    background: '0',
    controls: '1',
    muted: '0',
    autoplay: '1',
    quality: '1080p',
  })) {
    assert.equal(result.searchParams.get(key), value);
  }
  assert.equal(new URL(source).searchParams.get('background'), '1');
});
test('YouTube fullscreen keeps the privacy embed and enables controls', () => {
  const result = new URL(fullscreenVideoUrl('https://www.youtube-nocookie.com/embed/06Zn0NVoG2g'));
  assert.equal(result.hostname, 'www.youtube-nocookie.com');
  assert.equal(result.searchParams.get('autoplay'), '1');
  assert.equal(result.searchParams.get('controls'), '1');
  assert.equal(result.searchParams.get('fs'), '1');
});
test('unsupported or invalid embed URLs do not open a player', () => {
  for (const source of [
    'javascript:alert(1)',
    'https://example.com/embed/1',
    'broken-url',
    'http://player.vimeo.com/video/1',
  ]) {
    assert.equal(fullscreenVideoUrl(source), undefined);
  }
});
