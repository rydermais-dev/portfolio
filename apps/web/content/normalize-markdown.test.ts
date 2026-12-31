import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { containsMarkdown, normalizeMarkdown } from './normalize-markdown';

test('repairs flattened numbered sections and code', () => {
  const input = '**Título** Introdução. **1. Primeiro (*exemplo*)** — Texto. **2. Código** — Use `function f() { return 1; }`. Fim.';
  const result = normalizeMarkdown(input, 'Título');
  assert.match(result, /^Introdução\./);
  assert.match(result, /^## 1\. Primeiro \(\*exemplo\*\)$/m);
  assert.match(result, /^## 2\. Código$/m);
  assert.match(result, /```javascript\nfunction f\(\) \{ return 1; \}\n```/);
});

test('preserves structured Markdown and ordinary prose', () => {
  const markdown = '## 1. Início\n\nTexto.\n\n## 2. Fim';
  assert.equal(normalizeMarkdown(markdown), markdown);
  assert.equal(normalizeMarkdown('Um texto comum.'), 'Um texto comum.');
  assert.equal(containsMarkdown('**Negrito**'), true);
});
