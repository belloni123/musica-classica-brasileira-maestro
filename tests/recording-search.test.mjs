import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createClient } from '@supabase/supabase-js';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const clientComponent = () => null;
function load(path, dependencies = {}) {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  new Function('exports', 'require', code)(exports, name => {
    if (name in dependencies) return dependencies[name];
    if (name.startsWith('@/components/')) {
      return new Proxy({}, { get: () => clientComponent });
    }
    return require(name);
  });
  return exports;
}

const catalog = {
  '@/lib/catalog/instrumentation': load('../lib/catalog/instrumentation.ts'),
  '@/lib/catalog/composers': load('../lib/catalog/composers.ts'),
  '@/lib/catalog/options': load('../lib/catalog/options.ts'),
  '@/lib/catalog/duration': load('../lib/catalog/duration.ts'),
};
catalog['@/lib/catalog/filter-tags'] = load('../lib/catalog/filter-tags.ts', catalog);
const { savedSearchUrl } = load('../lib/search/saved.ts');

function work(number, slug, harps, publication_status = 'published') {
  return {
    id: `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`,
    display_title: slug, slug, harps, publication_status,
    has_choir: false, composers: { display_name: 'Pessoa de teste' },
  };
}
const cd = work(1, 'a-cd', 1);
const noRecording = work(2, 'b-sem-gravacao', 1);
const video = work(3, 'c-video', 2);
const draft = work(4, 'd-rascunho', 1, 'draft');

function fixture({ works = [cd, noRecording, video, draft], recordings = [
  { work_id: cd.id, url: null, description: 'CD de teste' },
  { work_id: video.id, url: 'https://example.test/audio' },
  { work_id: draft.id, url: 'https://example.test/rascunho' },
], recordingError = false } = {}) {
  const requests = [];
  // Real Supabase query builder, with the REST transport replaced. Filter before slicing as PostgREST does.
  const db = createClient('https://example.test', 'not-a-real-key', {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: async (input, init) => {
      const { pathname, searchParams } = new URL(input);
      const source = pathname.slice('/rest/v1/'.length);
      requests.push(source);
      if (source === 'rpc/works_with_recordings') {
        if (recordingError) return Response.json({ code: 'XX000', message: 'Falha simulada' }, { status: 500 });
        const published = new Set(works.filter(row => row.publication_status === 'published').map(row => row.id));
        return Response.json([...new Set(recordings.map(row => row.work_id).filter(id => published.has(id)))]);
      }
      if (source === 'composers') {
        assert.equal(searchParams.get('id'), null);
        return Response.json([{ id: 'c-01', slug: 'pessoa-de-teste', display_name: 'Pessoa de teste' }]);
      }
      assert.ok(source === 'works' || source === 'rpc/search_catalog_works', source);
      let rows = works.filter(row => `eq.${row.publication_status}` === searchParams.get('publication_status'));
      if (source === 'rpc/search_catalog_works') {
        const { instruments } = JSON.parse(init.body);
        assert.deepEqual(instruments, [{ instrument: 'Harpa', operator: 'igual', quantity: 1 }]);
        rows = rows.filter(row => row.harps === 1);
      }
      const idFilter = searchParams.get('id');
      if (idFilter) {
        const parsed = idFilter.match(/^(in|not\.in)\.\((.+)\)$/);
        assert.ok(parsed, idFilter);
        const ids = new Set(parsed[2].split(','));
        rows = rows.filter(row => ids.has(row.id) === (parsed[1] === 'in'));
      }
      assert.equal(searchParams.get('order'), 'display_title.asc,id.asc');
      rows.sort((a, b) => a.display_title.localeCompare(b.display_title) || a.id.localeCompare(b.id));
      const start = Number(searchParams.get('offset') ?? 0);
      const limit = Number(searchParams.get('limit') ?? rows.length);
      return Response.json(rows.slice(start, start + limit));
    } },
  });
  const { default: page } = load('../app/(public)/busca-avancada/page.tsx', {
    ...catalog,
    '@/lib/search/input': load('../lib/search/input.ts'),
    '@/lib/supabase/server': { createClient: async () => db },
  });
  return { requests, render: search => page({ searchParams: Promise.resolve(search) }) };
}

function propsIn(node, find) {
  if (Array.isArray(node)) return node.flatMap(child => propsIn(child, find));
  if (!node || typeof node !== 'object' || !node.props) return [];
  return [...(find(node.props) ? [node.props] : []), ...propsIn(node.props.children, find)];
}
const worksOnPage = tree => propsIn(tree, props => props.href?.startsWith('/obras/')).map(props => props.href);
const link = row => `/obras/${row.slug}`;

test('sem filtro de gravação mantém a busca por obras e não consulta a lista de gravações', async () => {
  const { render, requests } = fixture();
  assert.deepEqual(worksOnPage(await render({ titulo: 'teste' })), [cd, noRecording, video].map(link));
  assert.deepEqual(requests, ['works']);
});

test('as duas opções separam as obras, incluindo o CD sem link', async () => {
  const { render, requests } = fixture();
  assert.deepEqual(worksOnPage(await render({ com_gravacao: 'on' })), [cd, video].map(link));
  assert.deepEqual(worksOnPage(await render({ sem_gravacao: 'on' })), [link(noRecording)]);
  assert.deepEqual(requests, ['rpc/works_with_recordings', 'works', 'rpc/works_with_recordings', 'works']);
});

test('as duas opções se combinam com quantidade de harpas na busca salva', async () => {
  const { render, requests } = fixture();
  for (const [key, expected] of [['com_gravacao', cd], ['sem_gravacao', noRecording]]) {
    const url = new URL(savedSearchUrl({ path: '/busca-avancada', qtd_harpa: '1', [key]: 'on' }), 'https://example.test');
    assert.equal(url.pathname, '/busca-avancada');
    assert.deepEqual(Object.fromEntries(url.searchParams), { qtd_harpa: '1', [key]: 'on' });
    assert.deepEqual(worksOnPage(await render(Object.fromEntries(url.searchParams))), [link(expected)]);
  }
  assert.deepEqual(requests, ['rpc/works_with_recordings', 'rpc/search_catalog_works', 'rpc/works_with_recordings', 'rpc/search_catalog_works']);
});

test('o filtro é aplicado antes da paginação e preserva a ordem estável', async () => {
  const works = Array.from({ length: 54 }, (_, i) => work(100 + i, `obra-${String(i).padStart(2, '0')}`, 1));
  const recorded = works.slice(1);
  const { render } = fixture({ works, recordings: recorded.map(row => ({ work_id: row.id, url: null })) });
  const first = await render({ com_gravacao: 'on' });
  assert.deepEqual(worksOnPage(first), recorded.slice(0, 50).map(link));
  assert.equal(propsIn(first, props => props.page === 1 && props.hasNext === true).length, 1);
  const second = await render({ com_gravacao: 'on', pagina: '2' });
  assert.deepEqual(worksOnPage(second), recorded.slice(50).map(link));
  assert.equal(propsIn(second, props => props.page === 2 && props.hasNext === false).length, 1);
});

test('nenhuma gravação cadastrada é diferente de falha ao consultar gravações', async () => {
  const empty = fixture({ recordings: [] });
  assert.deepEqual(worksOnPage(await empty.render({ com_gravacao: 'on' })), []);
  assert.deepEqual(empty.requests, ['rpc/works_with_recordings']);
  assert.deepEqual(worksOnPage(await empty.render({ sem_gravacao: 'on' })), [cd, noRecording, video].map(link));
  const failure = fixture({ recordingError: true });
  for (const key of ['com_gravacao', 'sem_gravacao']) {
    const tree = await failure.render({ [key]: 'on' });
    assert.deepEqual(worksOnPage(tree), []);
    assert.ok(propsIn(tree, props => props.children === 'Não foi possível consultar as gravações. Tente novamente.').length > 0);
  }
  assert.deepEqual(failure.requests, ['rpc/works_with_recordings', 'rpc/works_with_recordings']);
});

test('busca só por compositor não consulta gravações nem deixa de retornar compositores', async () => {
  const { render, requests } = fixture();
  const tree = await render({ compositor: 'Pessoa de teste' });
  assert.equal(propsIn(tree, props => props.href === '/compositores/pessoa-de-teste').length, 1);
  assert.deepEqual(requests, ['composers']);
});
