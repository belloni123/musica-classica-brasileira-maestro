import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

function load(path, modules = {}) {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  new Function('exports', 'require', code)(exports, (name) => modules[name]);
  return exports;
}

const types = load('../lib/catalog/types.ts');
const { parseRecordingFormData } = load('../lib/validators/work-recording.ts', { '@/lib/catalog/types': types });

function form(values) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

test('gravação: link válido, descrição vazia vira null e ordem padrão é 1', () => {
  assert.deepEqual(parseRecordingFormData(form({ url: ' https://www.youtube.com/watch?v=abc ', description: '  ' })), {
    url: 'https://www.youtube.com/watch?v=abc',
    description: null,
    sort_order: 1,
  });
});

test('gravação: recusa link sem http(s) e ordem fora de 1 a 99', () => {
  assert.throws(() => parseRecordingFormData(form({ url: 'javascript:alert(1)' })), /link válido/);
  assert.throws(() => parseRecordingFormData(form({ url: '' })), /link válido/);
  assert.throws(() => parseRecordingFormData(form({ url: 'https://open.spotify.com/album/x', sort_order: '0' })), /ordem/);
  assert.equal(parseRecordingFormData(form({ url: 'https://open.spotify.com/album/x', sort_order: '2', description: 'OSB' })).sort_order, 2);
});
