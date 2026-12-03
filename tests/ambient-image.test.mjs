import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import vm from 'node:vm';
import sharp from 'sharp';
import ts from 'typescript';

const javascript = ts.transpileModule(readFileSync(new URL('../src/utils/ambient-image.ts', import.meta.url), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;
const context = { exports: {}, require: createRequire(import.meta.url), URL };
vm.runInNewContext(javascript, context);
const { ambientImage } = context.exports;

test('animated captures become small single-frame colour backdrops and reuse the build cache', async () => {
  for (const path of ['/nested-folders.gif', '/drop-zones.gif', '/integrations.gif']) {
    const pending = ambientImage(path);
    assert.equal(ambientImage(path), pending);
    const uri = await pending;
    assert.ok(uri.startsWith('data:image/webp;base64,'));
    const buffer = Buffer.from(uri.split(',')[1], 'base64');
    const metadata = await sharp(buffer).metadata();
    assert.equal(metadata.width, 96);
    assert.equal(metadata.pages ?? 1, 1);
    assert.ok(buffer.length < 10000, `${path}: ${buffer.length} bytes`);
  }
});

test('unavailable, remote and escaping paths omit the decorative backdrop safely', async () => {
  for (const path of [
    'https://example.com/image.gif',
    '//example.com/image.gif',
    '/missing-image.gif',
    '/%2e%2e%2fpackage.json',
    '/%zz',
  ]) {
    assert.equal(await ambientImage(path), null);
  }
});
