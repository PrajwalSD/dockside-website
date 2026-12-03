import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const javascript = ts.transpileModule(readFileSync(new URL('../src/utils/frontmatter.ts', import.meta.url), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;
const context = { exports: {}, require: createRequire(import.meta.url) };
vm.runInNewContext(javascript, context);
const transform = context.exports.readingTimeRemarkPlugin();
const text = (value) => ({ type: 'text', value });
const paragraph = (...children) => ({ type: 'paragraph', children });
function preview(children) {
  const file = { data: { astro: { frontmatter: { excerpt: 'Written summary' } } } };
  transform({ type: 'root', children }, file);
  return file.data.astro.frontmatter;
}

test('card previews use opening prose and flatten links and emphasis without headings or image captions', () => {
  const result = preview([
    { type: 'heading', depth: 2, children: [text('Overview')] },
    paragraph({ type: 'image', alt: 'Screenshot caption', url: '/capture.png' }),
    paragraph(
      text('Keep '),
      { type: 'strong', children: [text('files')] },
      text(' near '),
      {
        type: 'link',
        url: '/dockside-app',
        children: [text('your Dock')],
      },
      text('.')
    ),
  ]);
  assert.equal(result.openingExcerpt, 'Keep files near your Dock.');
  assert.equal(result.excerpt, 'Written summary');
});

test('long opening paragraphs are capped at a word boundary', () => {
  const result = preview([paragraph(text('Useful files and folders. '.repeat(30)))]);
  assert.ok(result.openingExcerpt.length <= 281);
  assert.ok(result.openingExcerpt.endsWith('…'));
  const uncut = result.openingExcerpt.slice(0, -1);
  assert.ok('Useful files and folders. '.repeat(30).startsWith(`${uncut} `));
});

test('image-only and empty articles do not invent an excerpt', () => {
  assert.equal(preview([]).openingExcerpt, undefined);
  assert.equal(
    preview([paragraph({ type: 'image', alt: 'A screenshot', url: '/capture.png' })]).openingExcerpt,
    undefined
  );
});
