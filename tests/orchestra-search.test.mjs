import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
function load(path, dependencies = {}) {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  new Function('exports', 'require', code)(exports, (name) => dependencies[name] ?? require(name));
  return exports;
}

const { parseOrchestraInput } = load('../lib/catalog/orchestra-input.ts');
const instrumentation = load('../lib/catalog/instrumentation.ts');
const { instrumentationCriteria, matchesInstrumentation, quantityBounds, describeQuantity } = instrumentation;
const composers = load('../lib/catalog/composers.ts');
const { filterTags } = load('../lib/catalog/filter-tags.ts', {
  '@/lib/catalog/composers': composers,
  '@/lib/catalog/instrumentation': instrumentation,
});

const full = { flautas: 2, oboes: 2, clarinetes: 2, fagotes: 2, trompas: 4, trompetes: 2, trombones: 3, tubas: 1 };

test('orchestra input reads the platform formula, glued digits, words and abbreviations', () => {
  assert.deepEqual(parseOrchestraInput('2 2 2 2 — 4 2 3 1 — timp — hp — cordas'), { values: { ...full, timpanos: 1, harpa: 1 }, unknown: [] });
  assert.deepEqual(parseOrchestraInput('2222 4231 timp+2 2hp').values, { ...full, timpanos: 1, percussao: 2, harpa: 2 });
  assert.deepEqual(parseOrchestraInput('22224231').values, full);
  assert.deepEqual(parseOrchestraInput('2 flautas, 2 oboés, 4 trompas e tímpanos').values, { flautas: 2, oboes: 2, trompas: 4, timpanos: 1 });
  assert.deepEqual(parseOrchestraInput('2 fl, 2 ob, 2 cl, 2 fg, 4 tpa, 2 tpt').values, { flautas: 2, oboes: 2, clarinetes: 2, fagotes: 2, trompas: 4, trompetes: 2 });
  assert.deepEqual(parseOrchestraInput('flauta: 2, oboé: 2, harpa').values, { flautas: 2, oboes: 2, harpa: 1 });
  assert.deepEqual(parseOrchestraInput('2 flutes, 2 horns, timpani, strings').values, { flautas: 2, trompas: 2, timpanos: 1 });
  assert.deepEqual(parseOrchestraInput('3222-4231-timp+1-str'), { values: { ...full, flautas: 3, timpanos: 1, percussao: 1 }, unknown: [] });
  assert.deepEqual(parseOrchestraInput('2.2.2.2 - 4.2.3.1 - tmp+perc - hp - str'), { values: { ...full, timpanos: 1, percussao: 1, harpa: 1 }, unknown: [] });
  assert.deepEqual(parseOrchestraInput('2222/4231/timp/2hp/str').values, { ...full, timpanos: 1, harpa: 2 });
  assert.deepEqual(parseOrchestraInput('timp-hp-str').values, { timpanos: 1, harpa: 1 });
});

test('orchestra input understands doublings and reports what it cannot read', () => {
  const daniels = parseOrchestraInput('3[1.2.picc] 2 2(cl-bx) 2 — 4 3 3 1+1(tbn-bx) — timp+3 — hp — cordas');
  assert.equal(daniels.values.flautas, 3);
  assert.equal(daniels.values.tubas, 1);
  assert.equal(daniels.values.percussao, 3);
  assert.deepEqual(parseOrchestraInput('fl 2 ob 1 xilofone'), { values: { flautas: 2, oboes: 1 }, unknown: ['xilofone'] });
});

test('one mode for the whole table: exactly, at most, at least', () => {
  assert.deepEqual(quantityBounds('2', 'exato'), [2, 2]);
  assert.deepEqual(quantityBounds('2', 'maximo'), [0, 2]);
  assert.deepEqual(quantityBounds('2', 'minimo'), [2, Infinity]);
  assert.deepEqual(quantityBounds('2-4', 'exato'), [2, 4]);
  assert.deepEqual(quantityBounds('4 a 2', 'maximo'), [2, 4]);
  assert.deepEqual(quantityBounds('2+', 'maximo'), [2, Infinity]);
  assert.equal(quantityBounds('', 'exato'), null);
  assert.throws(() => quantityBounds('duas', 'exato'));
});

const row = (name, quantity) => ({ minimum_quantity: quantity, maximum_quantity: quantity, quantity_text: null, instruments: { name } });
const orchestra = [row('Flauta', 2), row('Oboé', 2), row('Clarinete', 2), row('Fagote', 2), row('Trompa', 4), row('Trompete', 2), row('Trombone', 3), row('Tuba', 1), row('Harpa', 1)];

test('criteria follow the mode and match the registered instrumentation', () => {
  const c = (params) => instrumentationCriteria(params);
  assert.ok(matchesInstrumentation(orchestra, c({ qtd_trompas: '4' })));
  assert.ok(!matchesInstrumentation(orchestra, c({ qtd_trompas: '2' })));
  assert.ok(!matchesInstrumentation(orchestra, c({ modo: 'maximo', qtd_trompas: '2' })));
  assert.ok(matchesInstrumentation(orchestra, c({ modo: 'maximo', qtd_trompas: '4', qtd_harpa: '1', qtd_percussao: '0' })));
  assert.ok(!matchesInstrumentation(orchestra, c({ modo: 'maximo', qtd_harpa: '0' })));
  assert.ok(matchesInstrumentation(orchestra, c({ modo: 'minimo', qtd_trombones: '3' })));
  assert.ok(matchesInstrumentation(orchestra, c({ qtd_trompas: '2-4' })));
  assert.ok(!matchesInstrumentation(orchestra, c({ qtd_trompas: '5+' })));
  assert.deepEqual(c({ qtd_trompas: '2-4' }), [
    { instrument: 'Trompa', operator: 'maior', quantity: 1 },
    { instrument: 'Trompa', operator: 'menor', quantity: 5 },
  ]);
});

test('filter tags describe each filter and remove only that one', () => {
  assert.equal(describeQuantity('flautas', '2', 'maximo'), 'até 2 flautas');
  assert.equal(describeQuantity('harpa', '0', 'maximo'), 'sem harpas');
  assert.equal(describeQuantity('trompas', '1', 'exato'), '1 trompa');
  assert.equal(describeQuantity('trompas', '2+', 'exato'), '2 ou mais trompas');
  const tags = filterTags('/busca-avancada', { modo: 'maximo', qtd_flautas: '2', compositor: 'Nepomuceno', pagina: '2', regiao_brasileira: '' });
  assert.deepEqual(tags.map((tag) => tag.label), ['Compositor: Nepomuceno', 'até 2 flautas']);
  assert.equal(tags[1].href, '/busca-avancada?modo=maximo&compositor=Nepomuceno');
});
