import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const javascript = ts.transpileModule(
  readFileSync(new URL('../src/utils/crisp-navigation.ts', import.meta.url), 'utf8'),
  {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }
).outputText;
const context = { exports: {}, URL };
vm.runInNewContext(javascript, context);
const { mountCrispWidget, preserveCrispStyles } = context.exports;

test('the existing live chat node moves into the persistent host only once', () => {
  const chat = { conversation: 'existing chat', listeners: ['open', 'close'] };
  const children = [];
  let bodyChat = chat;
  const host = {
    append(node) {
      children.push(node);
      bodyChat = null;
    },
  };
  const doc = { getElementById: () => host, querySelector: () => bodyChat };
  mountCrispWidget(doc);
  mountCrispWidget(doc);
  assert.deepEqual(children, [chat]);
  assert.equal(children[0], chat);
});

test('navigation carries Crisp styles forward without duplicating them or retaining unrelated styles', () => {
  const makeLink = (href) => ({
    href,
    cloneNode() {
      return makeLink(this.href);
    },
  });
  const crisp = makeLink('https://client.crisp.chat/static/stylesheets/client.css');
  const current = { head: { querySelectorAll: () => [crisp, makeLink('https://example.com/site.css')] } };
  const links = [];
  const next = { head: { querySelectorAll: () => links, append: (node) => links.push(node) } };
  preserveCrispStyles(next, current);
  preserveCrispStyles(next, current);
  assert.equal(links.length, 1);
  assert.equal(links[0].href, crisp.href);
});
