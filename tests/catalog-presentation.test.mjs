import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

function load(path, dependencies = {}) {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  new Function('exports', 'require', code)(exports, id => dependencies[id]);
  return exports;
}
const { sortComposers, composerIndexLetter, composerBirthplace, composerEntryName, composerLifeSpan } = load('../lib/catalog/composers.ts');
const { instrumentationCode, instrumentationCriteria, matchesInstrumentation, orchestralInstruments, sortInstrumentationRows } = load('../lib/catalog/instrumentation.ts');
const composer = (display_name, surname = null) => ({ display_name, surname, canonical_name: 'Nome completo' });
const row = (name, quantity = 2, overrides = {}) => ({ instruments: { name }, minimum_quantity: quantity, maximum_quantity: quantity, quantity_text: null, ...overrides });
const orchestra = orchestralInstruments.map((instrument, index) => row(instrument.name, [2,2,2,2,4,2,3,1][index]));

test('surname heading controls ordering and letter filters, including accents and compound names', () => {
  const rows = [composer('Nepomuceno, Alberto'), composer('Levy, Alexandre'), composer('Garcia, José Maurício Nunes', 'Nunes Garcia'), composer('Álvares Lobo, Elias'), composer('Gomes, Antonio Carlos')];
  assert.deepEqual(sortComposers(rows).map(composerIndexLetter), ['A','G','G','L','N']);
  assert.deepEqual(sortComposers(rows, 'G').map(x => x.display_name), ['Garcia, José Maurício Nunes','Gomes, Antonio Carlos']);
  assert.equal(sortComposers(rows, 'A').length, 1);
  assert.equal(composerIndexLetter(composer('Heitor Villa-Lobos', 'Villa-Lobos')), 'V');
  assert.equal(sortComposers(rows, 'Z').length, 0);
});
test('entry name sorts by the last surname, as in the advisor pattern', () => {
  const rows = [
    { display_name: 'Sá Barreto, Homero de', entry_name: 'Barreto, Homero de Sá', canonical_name: 'x' },
    { display_name: 'Meneleu Campos, Octavio', entry_name: 'Campos, Octávio Meneleu', canonical_name: 'x' },
    { display_name: 'Álvares Lobo, Elias', entry_name: 'Lobo, Elias Álvares', canonical_name: 'x' },
  ];
  assert.deepEqual(sortComposers(rows).map(composerIndexLetter), ['B','C','L']);
  assert.equal(composerEntryName(rows[0]), 'Barreto, Homero de Sá');
  assert.equal(composerEntryName({ display_name: 'Levy, Alexandre', entry_name: null, canonical_name: 'x' }), 'Levy, Alexandre');
});
test('life span follows the advisor pattern and degrades to years or ?', () => {
  assert.equal(composerLifeSpan({ birth_city: 'Juiz de Fora', birth_date: '1869-03-20', birth_year: 1869, death_city: 'Juiz de Fora', death_date: '1906-10-10', death_year: 1906 }),
    '(Juiz de Fora, 20 de março de 1869 – Juiz de Fora, 10 de outubro de 1906)');
  assert.equal(composerLifeSpan({ birth_city: 'Belém', birth_year: 1834, death_year: 1885 }), '(Belém, 1834 – 1885)');
  assert.equal(composerLifeSpan({ death_year: 1832 }), '(? – 1832)');
  assert.equal(composerLifeSpan({}), '');
  assert.equal(composerLifeSpan({ birth_city: 'Vila Rica', birth_date: '1794-03-08', birth_year: 1794, birth_date_text: '8 ou 16 de março de 1794', death_city: 'Mariana', death_date: '1832-01-26', death_year: 1832 }),
    '(Vila Rica, 8 ou 16 de março de 1794 – Mariana, 26 de janeiro de 1832)');
});
test('birthplace displays city and UF without making up absent data', () => {
  assert.equal(composerBirthplace('Rio de Janeiro', 'Rio de Janeiro'), 'Rio de Janeiro — RJ');
  assert.equal(composerBirthplace('São Paulo', 'sp'), 'São Paulo — SP');
  assert.equal(composerBirthplace(null, 'Ceará'), 'CE');
  assert.equal(composerBirthplace('Nápoles', null), 'Nápoles');
  assert.equal(composerBirthplace(null, ''), 'Naturalidade não informada');
});
test('orchestral code follows user example, regardless of input order', () => {
  assert.equal(instrumentationCode([...orchestra, row('Tímpanos'), row('Violino'), row('Viola')].reverse()), '2 2 2 2 - 4 2 3 1 - timp - Cordas');
  assert.equal(instrumentationCode([]), null);
  assert.equal(instrumentationCode([row('Flauta'),row('Clarinete'),row('Trompa'),row('Trompete')]), '2 0 2 0 - 2 2 0 0');
});
test('harp comes before the strings, as in the score', () => {
  assert.equal(instrumentationCode([row('Violino'), row('Harpa', 1), ...orchestra, row('Tímpanos', 1)]), '2 2 2 2 - 4 2 3 1 - timp - Harpa (1) - Cordas');
  assert.deepEqual(sortInstrumentationRows([row('Violino'), row('Harpa', 1), row('Percussão', 1), row('Tímpanos', 1)], item => item.instruments.name).map(item => item.instruments.name),
    ['Tímpanos', 'Percussão', 'Harpa', 'Violino']);
});
test('orchestral code abbreviates percussion as perc', () => {
  assert.equal(instrumentationCode([...orchestra, row('Tímpanos', 1), row('Percussão', 1, {maximum_quantity:null}), row('Violino')]), '2 2 2 2 - 4 2 3 1 - timp - perc - Cordas');
});
test('instrument lists follow orchestral code order regardless of insertion order', () => {
  const entered = [row('Trompa', 4), row('Flauta', 2), row('Piano', 1), row('Violoncelo', 2), row('Tímpanos', 1), row('Oboé', 2), row('Violino', 2)];
  assert.deepEqual(sortInstrumentationRows(entered, item => item.instruments.name).map(item => item.instruments.name),
    ['Flauta', 'Oboé', 'Trompa', 'Tímpanos', 'Piano', 'Violino', 'Violoncelo']);
  assert.equal(entered[0].instruments.name, 'Trompa');
});
test('summary preserves ranges, unknowns, extras and optional/doubling markers', () => {
  const code = instrumentationCode([row('Flauta', 2, {maximum_quantity:3}), row('Oboé', null), row('Clarinete',2,{doubling:true}), row('Piano',1)]);
  assert.equal(code, '2–3 ? 2* 0 - 0 0 0 0 - Piano (1)');
  assert.ok(!instrumentationCode([row('Violão')]).includes('Cordas'));
});
test('each instrument filters with menor, igual or maior and combines with AND', () => {
  const c = params => instrumentationCriteria(params);
  assert.ok(matchesInstrumentation(orchestra, c({qtd_flautas:'2',qtd_oboes:'2',qtd_trompas:'4'})));
  assert.ok(!matchesInstrumentation(orchestra, c({qtd_flautas:'2',qtd_oboes:'3'})));
  assert.ok(matchesInstrumentation(orchestra, c({qtd_flautas:'3',op_flautas:'menor'})));
  assert.ok(!matchesInstrumentation(orchestra, c({qtd_flautas:'2',op_flautas:'menor'})));
  assert.ok(matchesInstrumentation(orchestra, c({qtd_trompas:'3',op_trompas:'maior'})));
  assert.ok(!matchesInstrumentation(orchestra, c({qtd_trompas:'4',op_trompas:'maior'})));
});
test('timpani and percussion are quantities; absence counts as zero only with registered instrumentation', () => {
  const c = params => instrumentationCriteria(params);
  assert.ok(matchesInstrumentation(orchestra, c({qtd_timpanos:'0'})));
  assert.ok(!matchesInstrumentation(orchestra, c({qtd_timpanos:'0',op_timpanos:'maior'})));
  assert.ok(matchesInstrumentation([...orchestra,row('Tímpanos',1)], c({qtd_timpanos:'0',op_timpanos:'maior'})));
  assert.ok(matchesInstrumentation([...orchestra,row('Percussão',2)], c({qtd_percussao:'2'})));
  assert.ok(!matchesInstrumentation([], c({qtd_timpanos:'0'})));
});
test('ranges and open quantities only match when the condition is certain', () => {
  const c = params => instrumentationCriteria(params);
  const open = [row('Percussão',1,{maximum_quantity:null})];
  assert.ok(!matchesInstrumentation(open, c({qtd_percussao:'1'})));
  assert.ok(!matchesInstrumentation(open, c({qtd_percussao:'3',op_percussao:'menor'})));
  assert.ok(matchesInstrumentation(open, c({qtd_percussao:'0',op_percussao:'maior'})));
  const range = [row('Flauta',2,{maximum_quantity:3})];
  assert.ok(!matchesInstrumentation(range, c({qtd_flautas:'2'})));
  assert.ok(matchesInstrumentation(range, c({qtd_flautas:'4',op_flautas:'menor'})));
  assert.ok(!matchesInstrumentation(range, c({qtd_flautas:'3',op_flautas:'menor'})));
  assert.ok(!matchesInstrumentation([row('Flauta',null)], c({qtd_flautas:'2'})));
});
test('blank quantity is no filter; invalid numbers and operators are handled', () => {
  assert.deepEqual(instrumentationCriteria({qtd_flautas:' ',op_flautas:'maior'}), []);
  assert.deepEqual(instrumentationCriteria({qtd_flautas:'2',op_flautas:'xyz'}), [{instrument:'Flauta',operator:'igual',quantity:2}]);
  for(const value of ['-1','2.5','abc','1001']) assert.throws(() => instrumentationCriteria({qtd_flautas:value}));
});
test('instrumentation formula follows the Daniels rules: cordas, timp, hyphens and brackets', () => {
  const { portugueseInstrumentationText: f } = load('../lib/catalog/options.ts');
  assert.equal(f('3(pic) 2 2 2 — 4 2 3 1 — tmp+1 — str'), '3(picc) 2 2 2 — 4 2 3 1 — timp+1 — cordas');
  assert.equal(f('2 2 2 2 — tp — Timp — perc'), '2 2 2 2 — timp — timp — perc');
  assert.equal(f('2 2 2 2 - Str'), '2 2 2 2 — cordas');
  assert.equal(f('strings, estrela, str.'), 'strings, estrela, cordas.');
  assert.equal(f('3(1.2.picc) 2 3(1.2.clb) 2 — 4 2 4[1.2.3.tbn bx] 1 — timp+2 — Cordas\nperc.: pratos/bombo'),
    '3[1.2.picc] 2 3[1.2.cl-bx] 2 — 4 2 4[1.2.3.tbn-bx] 1 — timp+2 — cordas\nperc: prato/bombo');
  assert.equal(f('2 3[1.2.Eh] 2 2 — 4 4[1.2.cornet.cornet] 3 1 — timp — cordas'), '2 3[1.2.ci] 2 2 — 4 4[1.2.cnt.cnt] 3 1 — timp — cordas');
  assert.equal(f('violino solo\r\n2 2 2 2 — 2 0 0 0 — cordas'), 'violino solo\n2 2 2 2 — 2 0 0 0 — cordas');
  assert.equal(f('perc: caixa clara, tam-tam'), 'perc: caixa clara, tam-tam');
  assert.equal(f(null), null);
});
test('titles mark larger works in italics with asterisks', () => {
  const { titleParts, plainTitle } = load('../lib/catalog/titles.ts');
  assert.deepEqual(titleParts('Sinfonia (de *Il Guarany*)'), [{ text: 'Sinfonia (de ', italic: false }, { text: 'Il Guarany', italic: true }, { text: ')', italic: false }]);
  assert.equal(plainTitle('Cantigas e danças dos negros (de *O Contratador dos Diamantes*)'), 'Cantigas e danças dos negros (de O Contratador dos Diamantes)');
  assert.equal(plainTitle('Serenata'), 'Serenata');
  assert.equal(plainTitle('5 * 3'), '5  3');
  assert.deepEqual(titleParts(null), []);
});
test('durations show minutes and seconds rounded up to ten seconds', () => {
  const { formatDuration } = load('../lib/catalog/duration.ts');
  assert.deepEqual([8.18, 4.58, 8.67, 12.67, 2.5, 8, '3.83'].map(formatDuration), [`8'20"`, `4'40"`, `8'40"`, `12'40"`, `2'30"`, `8'00"`, `3'50"`]);
  assert.equal(formatDuration(null), null);
  assert.equal(formatDuration(9.99), `10'00"`);
  assert.equal(formatDuration(8.18, { roundUp: false }), `8'11"`);
  const { parseDuration } = load('../lib/catalog/duration.ts');
  assert.deepEqual([`8'20"`, "8'20", '8:20', '8.5', '8,5', '12', "4'", '', `8’20”`].map(parseDuration), [8.33, 8.33, 8.33, 8.5, 8.5, 12, 4, null, 8.33]);
  assert.ok(Number.isNaN(parseDuration("8'75")));
  assert.ok(Number.isNaN(parseDuration('oito')));
});
test('formula lists the instruments it describes, with strings as cordas', () => {
  const { formulaInstruments } = load('../lib/catalog/formula.ts', { '@/lib/catalog/options': load('../lib/catalog/options.ts') });
  const list = formulaInstruments('3[1.picc.picc] 2 2 2 — 4 4[1.2.cnt.cnt] 3 1 — timp+3 — hp — cordas\nperc: caixa clara, prato, bombo');
  assert.deepEqual(list.map(row => `${row.name}:${row.quantity}`), ['Flauta:1','Piccolo:2','Oboé:2','Clarineta:2','Fagote:2','Trompa:4','Trompete:2','Cornet:2','Trombone:3','Tuba:1','Tímpanos:1','Percussão:3','Harpa:1','Cordas:null']);
  assert.equal(list.find(row => row.name === 'Percussão').detail, 'caixa clara, prato, bombo');
  const doubled = formulaInstruments('violino solo\n2[1.2/picc] 2 2 2 — 4 2 4[1.2.3.tbn-bx] 1* — timp — 2hp — cordas');
  assert.deepEqual(doubled.slice(0, 2), [{ name: 'Violino solo', quantity: null }, { name: 'Flauta', quantity: 2, detail: 'a 2ª toca também piccolo' }]);
  assert.deepEqual(doubled.filter(row => /Trombone|Tuba|Harpa/.test(row.name)), [{ name: 'Trombone', quantity: 3 }, { name: 'Trombone-baixo', quantity: 1 }, { name: 'Tuba', quantity: 1, detail: 'ver observações' }, { name: 'Harpa', quantity: 2 }]);
  assert.deepEqual(formulaInstruments('cordas'), [{ name: 'Cordas', quantity: null }]);
  assert.deepEqual(formulaInstruments('1(pic) 2 2(clb) 2 — 4 3 3+1(tbn bx) 1 — timp+perc — Cordas').map(row => [row.name, row.quantity, row.detail]),
    [['Flauta', 1, 'inclui piccolo'], ['Oboé', 2, undefined], ['Clarineta', 2, 'inclui clarineta baixo'], ['Fagote', 2, undefined], ['Trompa', 4, undefined], ['Trompete', 3, undefined],
     ['Trombone', 3, undefined], ['Trombone-baixo', 1, undefined], ['Tuba', 1, undefined], ['Tímpanos', 1, undefined], ['Percussão', null, undefined], ['Cordas', null, undefined]]);
  assert.equal(formulaInstruments('2[1.2.cfg] 2 2 2 — 4 2 3 1 — timp — cordas'), null);
  assert.equal(formulaInstruments(null), null);
});
test('bass trombone stays before the tuba and a perc line always shows under the formula', () => {
  const { formulaInstruments } = load('../lib/catalog/formula.ts', { '@/lib/catalog/options': load('../lib/catalog/options.ts') });
  const hosanna = formulaInstruments('2 2 2 2 — 4 3 3 1+1(tbn-bx) — timp — hp — cordas');
  assert.deepEqual(hosanna.map(row => row.name).filter(name => /Trombone|Tuba/.test(name)), ['Trombone', 'Trombone-baixo', 'Tuba']);
  const cauchemar = formulaInstruments('2 2 2 2 — 4 2 3 1 — timp+1 — hp — cordas\nperc: prato');
  assert.deepEqual(cauchemar.find(row => row.name === 'Percussão'), { name: 'Percussão', quantity: 1, detail: 'prato' });
  const comala = formulaInstruments('3 2 2 2 — 4 2 3 1 — timp — 2hp — cordas\nperc: prats, bomb');
  const names = comala.map(row => row.name);
  assert.equal(names.indexOf('Percussão'), names.indexOf('Tímpanos') + 1);
  assert.deepEqual(comala.find(row => row.name === 'Percussão'), { name: 'Percussão', quantity: null, detail: 'prato, bombo' });
});
test('formula reads voices above and a fanfarra line below', () => {
  const { formulaInstruments } = load('../lib/catalog/formula.ts', { '@/lib/catalog/options': load('../lib/catalog/options.ts') });
  const miguez = formulaInstruments('mezzo-soprano solo\ncoro SSAATTBB\n3[1.2.picc] 2 2 2 — 4 2 3[1.2.tbn-bx] 1 — timp+2 — hp — org — cordas\nperc: bombo, prato\nfanfarra: 2 clarins em Fá, 2 clarins em Mi♭');
  assert.deepEqual(miguez.slice(0, 2).map(row => row.name), ['Mezzo-soprano solo', 'Coro SSAATTBB']);
  assert.deepEqual(miguez.find(row => row.name === 'Percussão'), { name: 'Percussão', quantity: 2, detail: 'bombo, prato' });
  assert.deepEqual(miguez.at(-1), { name: 'Fanfarra', quantity: null, detail: '2 clarins em Fá, 2 clarins em Mi♭' });
  assert.equal(formulaInstruments('2 2 2 2 — 4 2 3 1 — timp — cordas\nobservação solta'), null);
});
