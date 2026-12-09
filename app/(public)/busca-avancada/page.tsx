import Link from "next/link";
import { SignInLinks } from "@/components/layout/sign-in-links";
import { ClearSearchButton } from "@/components/search/clear-search-button";
import { SaveSearch } from "@/components/catalog/save-search";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/server";
import { hasInstrumentationCriteria, instrumentationCriteria, quantityMode, quantityModes, searchInstrumentGroups, searchInstrumentLabels, searchInstruments } from "@/lib/catalog/instrumentation";
import { OrchestraInput } from "@/components/search/orchestra-input";
import { FilterTags } from "@/components/search/filter-tags";
import { filterTags } from "@/lib/catalog/filter-tags";
import { brazilianStates, composerEntryName, composerLifeSpan, sortComposers } from "@/lib/catalog/composers";
import { brazilianRegions, orchestraTypes, compositionYearLabel } from "@/lib/catalog/options";

import { SearchPagination } from "@/components/ui/search-pagination";
import { cleanText, cleanNumber, searchPattern, validateSearchRanges, pageNumber } from "@/lib/search/input";
import { WorkTitle } from "@/components/catalog/work-title";
import { formatDuration } from "@/lib/catalog/duration";

type AdvancedSearchPageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

type WorkResult = {
  id: string;
  display_title: string;
  slug: string;
  composition_year_start: number | null;
  composition_year_end: number | null;
  duration_minutes: number | null;
  formation_type: string | null;
  performing_forces: string | null;
  instrumentation_text: string | null;
  public_summary: string | null;
  composers: { display_name: string } | Array<{ display_name: string }> | null;
};

type ComposerResult = {
  id: string;
  display_name: string;
  canonical_name: string;
  surname: string | null;
  slug: string;
  birth_year: number | null;
  death_year: number | null;
  birth_city: string | null;
  birth_state: string | null;
  entry_name: string | null;
  birth_date: string | null;
  birth_date_text: string | null;
  death_date_text: string | null;
  death_date: string | null;
  death_city: string | null;
};

export const dynamic = "force-dynamic";

const composerKeys = ["compositor", "nacionalidade", "estado_nascimento", "regiao_brasileira", "genero", "nascimento_de", "nascimento_ate", "falecimento_de", "falecimento_ate"];

const RESULT_LIMIT = 50;

function isChecked(value?: string) {
  return value === "on" || value === "true" || value === "1";
}

function composerName(value: WorkResult["composers"]) {
  if (Array.isArray(value)) return value[0]?.display_name ?? "-";
  return value?.display_name ?? "-";
}

function hasAnySearch(params: Record<string, string | undefined>) {
  // Operators always arrive with the form; only a quantity makes them a criterion.
  return Object.entries(params).filter(([key]) => key !== "pagina" && key !== "modo" && !key.startsWith("op_")).some(([, value]) => cleanText(value).length > 0 || isChecked(value));
}

/** Only composer fields filled in: the search answers with composers, not with their works. */
function isComposerOnlySearch(params: Record<string, string | undefined>) {
  const filled = Object.entries(params)
    .filter(([key]) => key !== "pagina" && key !== "modo" && !key.startsWith("op_"))
    .filter(([, value]) => cleanText(value).length > 0 || isChecked(value))
    .map(([key]) => key);
  return filled.length > 0 && filled.every(key => composerKeys.includes(key));
}

async function runComposerSearch(params: Record<string, string | undefined>) {
  try {
    validateSearchRanges(params);
    const supabase = await createClient();
    const composer = cleanText(params.compositor);
    const nationality = cleanText(params.nacionalidade);
    const birthState = brazilianStates.find(([, code]) => code === params.estado_nascimento);
    const region = brazilianRegions.find((candidate) => candidate === params.regiao_brasileira);
    const gender = cleanText(params.genero);
    const birthFrom = cleanNumber(params.nascimento_de);
    const birthTo = cleanNumber(params.nascimento_ate);
    const deathFrom = cleanNumber(params.falecimento_de);
    const deathTo = cleanNumber(params.falecimento_ate);
    let request = supabase
      .from("composers")
      .select("id,display_name,canonical_name,surname,entry_name,slug,birth_date,birth_date_text,birth_year,birth_city,birth_state,death_date,death_date_text,death_year,death_city")
      .eq("publication_status", "published")
      .order("display_name", { ascending: true })
      .order("id", { ascending: true })
      .range((pageNumber(params.pagina) - 1) * RESULT_LIMIT, pageNumber(params.pagina) * RESULT_LIMIT);
    if (composer) request = request.ilike("search_document", searchPattern(composer));
    if (nationality) request = request.or(`nationality.ilike.%${nationality}%,ethnicity_identity.ilike.%${nationality}%`);
    if (birthState) request = request.in("birth_state", [birthState[0], birthState[1]]);
    if (region) request = request.eq("brazil_region", region);
    if (gender) request = request.ilike("gender", `%${gender}%`);
    if (birthFrom !== null) request = request.gte("birth_year", birthFrom);
    if (birthTo !== null) request = request.lte("birth_year", birthTo);
    if (deathFrom !== null) request = request.gte("death_year", deathFrom);
    if (deathTo !== null) request = request.lte("death_year", deathTo);

    const { data, error } = await request;
    if (error) throw error;
    return { composers: (data ?? []) as ComposerResult[], error: null };
  } catch (error) {
    return {
      composers: [] as ComposerResult[],
      error: error instanceof Error ? error.message : "Não foi possível concluir a pesquisa avançada.",
    };
  }
}

async function runAdvancedSearch(params: Record<string, string | undefined>) {
  if (!hasAnySearch(params)) {
    return { works: [] as WorkResult[], error: null };
  }

  try {
    validateSearchRanges(params);
    const instruments = instrumentationCriteria(params);
    const supabase = await createClient();
    const title = cleanText(params.titulo);
    const compositionFrom = cleanNumber(params.composicao_de);
    const compositionTo = cleanNumber(params.composicao_ate);
    const durationFrom = cleanNumber(params.duracao_de);
    const durationTo = cleanNumber(params.duracao_ate);
    const formation = cleanText(params.formacao);
    const instrumentalSolo = cleanText(params.solista_instrumental);
    const vocalSolo = cleanText(params.solista_vocal);

    const composer = cleanText(params.compositor);
    const nationality = cleanText(params.nacionalidade);
    const birthState = brazilianStates.find(([, code]) => code === params.estado_nascimento);
    const region = brazilianRegions.find((candidate) => candidate === params.regiao_brasileira);
    const gender = cleanText(params.genero);
    const birthFrom = cleanNumber(params.nascimento_de);
    const birthTo = cleanNumber(params.nascimento_ate);
    const deathFrom = cleanNumber(params.falecimento_de);
    const deathTo = cleanNumber(params.falecimento_ate);

    const filtersInstrumentation = hasInstrumentationCriteria(instruments) || Boolean(instrumentalSolo || vocalSolo);
    // PostgREST cannot filter embedded composers on an RPC result, so the
    // instrumentation search receives the composer filters as arguments.
    const source = filtersInstrumentation
      ? supabase.rpc("search_catalog_works", {
          instruments,
          solo_query: instrumentalSolo,
          voice_query: vocalSolo,
          composer_pattern: composer ? searchPattern(composer) : "",
          nationality,
          birth_states: birthState ? [birthState[0], birthState[1]] : [],
          region: region ?? "",
          gender,
          birth_from: birthFrom,
          birth_to: birthTo,
          death_from: deathFrom,
          death_to: deathTo,
        })
      : supabase.from("works");
    let request = source
      .select(
        "id,display_title,slug,composition_year_start,composition_year_end,duration_minutes,formation_type,performing_forces,public_summary,composers!inner(display_name)",
      )
      .eq("publication_status", "published")
      .order("display_title", { ascending: true })
      .order("id", { ascending: true })
      .range((pageNumber(params.pagina) - 1) * RESULT_LIMIT, pageNumber(params.pagina) * RESULT_LIMIT);

    if (!filtersInstrumentation) {
      if (composer) request = request.ilike("composers.search_document", searchPattern(composer));
      if (nationality) request = request.or(`nationality.ilike.%${nationality}%,ethnicity_identity.ilike.%${nationality}%`, { referencedTable: "composers" });
      if (birthState) request = request.in("composers.birth_state", [birthState[0], birthState[1]]);
      if (region) request = request.eq("composers.brazil_region", region);
      if (gender) request = request.ilike("composers.gender", `%${gender}%`);
      if (birthFrom !== null) request = request.gte("composers.birth_year", birthFrom);
      if (birthTo !== null) request = request.lte("composers.birth_year", birthTo);
      if (deathFrom !== null) request = request.gte("composers.death_year", deathFrom);
      if (deathTo !== null) request = request.lte("composers.death_year", deathTo);
    }
    if (title) request = request.ilike("search_document", searchPattern(title));
    if (compositionFrom !== null) request = request.or(`composition_year_start.gte.${compositionFrom},and(composition_year_start.is.null,composition_year_end.gte.${compositionFrom})`);
    if (compositionTo !== null) request = request.or(`composition_year_start.lte.${compositionTo},and(composition_year_start.is.null,composition_year_end.lte.${compositionTo})`);
    if (durationFrom !== null) request = request.gte("duration_minutes", durationFrom);
    if (durationTo !== null) request = request.lte("duration_minutes", durationTo);
    if (orchestraTypes.some(type => type === formation)) request = request.eq("formation_type", formation);
    if (isChecked(params.coro)) request = request.eq("has_choir", true);
    if (isChecked(params.sem_coro)) request = request.eq("has_choir", false);
    if (isChecked(params.solista)) request = request.eq("has_soloist", true);

    const withRecording = isChecked(params.com_gravacao);
    if (withRecording || isChecked(params.sem_gravacao)) {
      // Both sources return work IDs. Apply the condition to the query, not the paginated results.
      const recorded = await supabase.rpc("works_with_recordings");
      if (recorded.error) throw new Error("Não foi possível consultar as gravações. Tente novamente.");
      const ids = (recorded.data ?? []) as string[];
      if (withRecording && ids.length === 0) return { works: [] as WorkResult[], error: null };
      if (withRecording) request = request.in("id", ids);
      else if (ids.length) request = request.not("id", "in", `(${ids.join(",")})`);
    }

    const { data, error } = await request;
    if (error) {
      if (filtersInstrumentation && error.code === "42501") {
        throw new Error("Entre com uma conta com acesso ao catálogo para pesquisar instrumentação detalhada.");
      }
      if (filtersInstrumentation) throw new Error("Não foi possível consultar a instrumentação. Tente novamente.");
      throw error;
    }

    return { works: (data ?? []) as unknown as WorkResult[], error: null };
  } catch (error) {
    return {
      works: [] as WorkResult[],
      error: error instanceof Error ? error.message : "Não foi possível concluir a pesquisa avançada.",
    };
  }
}

function instrumentationFilled(params: Record<string, string | undefined>) {
  return searchInstruments.some(instrument => Boolean(params[`qtd_${instrument.key}`]?.trim()));
}

function value(params: Record<string, string | undefined>, key: string) {
  return params[key] ?? "";
}

export default async function AdvancedSearchPage({ searchParams }: AdvancedSearchPageProps) {
  const params = await searchParams;
  const searched = hasAnySearch(params);
  const composerOnly = isComposerOnlySearch(params);
  const { works, error: worksError } = composerOnly ? { works: [] as WorkResult[], error: null } : await runAdvancedSearch(params);
  const { composers, error: composersError } = composerOnly ? await runComposerSearch(params) : { composers: [] as ComposerResult[], error: null };
  const error = worksError ?? composersError;
  const resultCount = composerOnly ? composers.length : works.length;

  return (
    <div className="grid gap-7">
      <div className="flex items-start justify-between gap-4 border-b border-[var(--border-strong)] pb-4">
        <div>
          <h1 className="text-3xl font-semibold leading-tight text-[var(--foreground-strong)]">
            Busca avançada
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Combine critérios de programação, formação, período, duração e instrumentação.
          </p>
        </div>
        <SignInLinks />
      </div>

      <form action="/busca-avancada" key={JSON.stringify(params)} className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="grid gap-2">
          <details className="bg-[var(--panel-blue)] p-3" open>
            <summary className="cursor-pointer text-sm font-semibold">Compositor, origem e datas</summary>
            <div className="mt-4 grid gap-3 text-sm">
              <label className="grid gap-1">
                Nome
                <Input className="rounded-sm bg-white" defaultValue={value(params, "compositor")} name="compositor" />
              </label>
              <label className="grid gap-1">
                Estado de nascimento
                <select className="h-10 rounded-sm border border-[var(--border)] bg-white px-3" defaultValue={value(params, "estado_nascimento")} name="estado_nascimento">
                  <option value="">Todos os estados</option>
                  {brazilianStates.map(([name, code]) => <option key={code} value={code}>{name} ({code})</option>)}
                </select>
              </label>
              <label className="grid gap-1">
                Região brasileira
                <select className="h-10 rounded-sm border border-[var(--border)] bg-white px-3" defaultValue={value(params, "regiao_brasileira")} name="regiao_brasileira">
                  <option value="">Todas as regiões</option>
                  {brazilianRegions.map(region => <option key={region} value={region}>{region}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1">
                  Nascimento de
                  <Input className="rounded-sm bg-white" defaultValue={value(params, "nascimento_de")} name="nascimento_de" type="number" />
                </label>
                <label className="grid gap-1">
                  até
                  <Input className="rounded-sm bg-white" defaultValue={value(params, "nascimento_ate")} name="nascimento_ate" type="number" />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1">
                  Falecimento de
                  <Input className="rounded-sm bg-white" defaultValue={value(params, "falecimento_de")} name="falecimento_de" type="number" />
                </label>
                <label className="grid gap-1">
                  até
                  <Input className="rounded-sm bg-white" defaultValue={value(params, "falecimento_ate")} name="falecimento_ate" type="number" />
                </label>
              </div>
              <label className="grid gap-1">
                Gênero
                <Input className="rounded-sm bg-white" defaultValue={value(params, "genero")} name="genero" />
              </label>
            </div>
          </details>

          <details className="bg-[var(--panel-blue)] p-3" open>
            <summary className="cursor-pointer text-sm font-semibold">Título, ano de composição e duração</summary>
            <div className="mt-4 grid gap-3 text-sm">
              <label className="grid gap-1">
                Título da obra
                <Input className="rounded-sm bg-white" defaultValue={value(params, "titulo")} name="titulo" />
              </label>
              <fieldset className="grid gap-1">
                <legend>Ano de composição</legend>
                <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1">
                  De
                  <Input className="rounded-sm bg-white" defaultValue={value(params, "composicao_de")} name="composicao_de" type="number" />
                </label>
                <label className="grid gap-1">
                  até
                  <Input className="rounded-sm bg-white" defaultValue={value(params, "composicao_ate")} name="composicao_ate" type="number" />
                </label>
                </div>
              </fieldset>
              <fieldset className="grid gap-1">
                <legend>Duração</legend>
                <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1">
                  De
                  <span className="flex items-center gap-2"><Input className="rounded-sm bg-white" defaultValue={value(params, "duracao_de")} name="duracao_de" min={0} step="any" type="number" /><span>min</span></span>
                </label>
                <label className="grid gap-1">
                  Até
                  <span className="flex items-center gap-2"><Input className="rounded-sm bg-white" defaultValue={value(params, "duracao_ate")} name="duracao_ate" min={0} step="any" type="number" /><span>min</span></span>
                </label>
                </div>
              </fieldset>
            </div>
          </details>

          <details className="bg-[var(--panel-blue)] p-3">
            <summary className="cursor-pointer text-sm font-semibold">Tipo de orquestra</summary>
            <label className="mt-4 grid gap-1 text-sm">
              Tipo de orquestra
              <select className="h-10 rounded-sm border border-[var(--border)] bg-white px-3" defaultValue={value(params, "formacao")} name="formacao">
                <option value="">Qualquer tipo</option>
                {orchestraTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
          </details>

          <details className="bg-[var(--panel-blue)] p-3" open={instrumentationFilled(params)}>
            <summary className="cursor-pointer text-sm font-semibold">Instrumentação</summary>
            <fieldset className="mt-3 grid gap-1 text-sm">
              <legend className="mb-1 font-medium">Buscar obras com:</legend>
              {quantityModes.map(mode => <label className="flex items-center gap-2" key={mode.value}>
                <input data-reset-checked={mode.value === "exato" ? "" : undefined} defaultChecked={quantityMode(params.modo) === mode.value} name="modo" type="radio" value={mode.value} />
                {mode.label}
              </label>)}
            </fieldset>
            <p className="mt-2 text-xs leading-5 text-[var(--muted-foreground)]">Campo vazio = qualquer quantidade.</p>
            <div className="mt-3 grid gap-4 text-sm">
              {searchInstrumentGroups.map(group => <div className="grid gap-2" key={group.label}>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">{group.label}</p>
                {group.keys.map(key => <label className="grid grid-cols-[1fr_5rem] items-center gap-2" key={key}>
                  <span>{searchInstrumentLabels[key].label}</span>
                  <Input aria-label={`Quantidade de ${searchInstrumentLabels[key].label}`} autoComplete="off" className="rounded-sm bg-white text-center"
                    defaultValue={value(params, `qtd_${key}`)} inputMode="numeric" maxLength={9} name={`qtd_${key}`} />
                </label>)}
              </div>)}
            </div>
            <p className="mt-3 text-xs leading-5 text-[var(--muted-foreground)]">
              Também vale escrever uma faixa, como 2-4 (de 2 a 4), ou 2+ (2 ou mais). Obras sem instrumentação cadastrada ficam de fora.
            </p>
            <OrchestraInput />
          </details>

          <details className="bg-[var(--panel-blue)] p-3">
            <summary className="cursor-pointer text-sm font-semibold">Solista(s) instrumental(is)</summary>
            <label className="mt-4 grid gap-1 text-sm">
              Instrumento solista
              <Input className="rounded-sm bg-white" defaultValue={value(params, "solista_instrumental")} name="solista_instrumental" />
            </label>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input defaultChecked={isChecked(params.solista)} name="solista" type="checkbox" />
              Mostrar obras com solista
            </label>
          </details>

          <details className="bg-[var(--panel-blue)] p-3">
            <summary className="cursor-pointer text-sm font-semibold">Solista(s) vocal(is)</summary>
            <label className="mt-4 grid gap-1 text-sm">
              Voz
              <Input className="rounded-sm bg-white" defaultValue={value(params, "solista_vocal")} name="solista_vocal" placeholder="Soprano, tenor..." />
            </label>
          </details>

          <details className="bg-[var(--panel-blue)] p-3">
            <summary className="cursor-pointer text-sm font-semibold">Coro</summary>
            <div className="mt-4 grid gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input defaultChecked={isChecked(params.coro)} name="coro" type="checkbox" />
                Com coro
              </label>
              <label className="flex items-center gap-2">
                <input defaultChecked={isChecked(params.sem_coro)} name="sem_coro" type="checkbox" />
                Sem coro
              </label>
            </div>
          </details>

          <details className="bg-[var(--panel-blue)] p-3" open={isChecked(params.com_gravacao) || isChecked(params.sem_gravacao)}>
            <summary className="cursor-pointer text-sm font-semibold">Gravação</summary>
            <div className="mt-4 grid gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input defaultChecked={isChecked(params.com_gravacao)} name="com_gravacao" type="checkbox" />
                Com gravação
              </label>
              <label className="flex items-center gap-2">
                <input defaultChecked={isChecked(params.sem_gravacao)} name="sem_gravacao" type="checkbox" />
                Sem gravação
              </label>
            </div>
          </details>


          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="submit" variant="primary">
              <Search size={19} aria-hidden="true" />
              Pesquisar
            </Button>
            <ClearSearchButton href="/busca-avancada" />
          </div>
        </div>

        <div className="grid content-start gap-6">

          {searched ? <FilterTags tags={filterTags("/busca-avancada", params)} /> : null}
          {error ? <Card className="text-sm text-[var(--muted-foreground)]">{error}</Card> : null}
          {error ? null : !searched ? (
            <EmptyState title="Escolha um ou mais critérios" />
          ) : composerOnly ? (
            composers.length === 0 ? <EmptyState title="Nenhum compositor encontrado" /> : (
            <section className="grid gap-3">
              <h2 className="text-2xl font-normal">Compositores</h2>
              {sortComposers(composers).slice(0, RESULT_LIMIT).map((composer) => (
                <Link href={`/compositores/${composer.slug}`} key={composer.id}>
                  <Card className="transition-colors hover:border-[var(--border-strong)]">
                    <h3 className="text-xl font-normal">{composerEntryName(composer)}</h3>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                      {composerLifeSpan(composer) || "Datas não informadas"}
                    </p>
                  </Card>
                </Link>
              ))}
            </section>)
          ) : works.length === 0 ? (
            <EmptyState title="Nenhuma obra encontrada" />
          ) : (
            <section className="grid gap-3">
              <h2 className="text-2xl font-normal">Resultados</h2>
              {works.slice(0, RESULT_LIMIT).map((work) => (
                <Link href={`/obras/${work.slug}`} key={work.id}>
                  <Card className="transition-colors hover:border-[var(--border-strong)]">
                    <h3 className="text-xl font-normal"><WorkTitle title={work.display_title} /></h3>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                      {composerName(work.composers)} · {compositionYearLabel(work.composition_year_start, work.composition_year_end)} ·{" "}
                      {formatDuration(work.duration_minutes) ?? "duração não informada"}
                    </p>
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                      {work.performing_forces ?? work.formation_type ?? "formação não informada"}
                    </p>
                  </Card>
                </Link>
              ))}
            </section>
          )}
        </div>
      </form>
      {searched && !error && <SaveSearch path="/busca-avancada" params={params} />}
      {searched && !error && <SearchPagination path="/busca-avancada" params={params} page={pageNumber(params.pagina)} hasNext={resultCount > RESULT_LIMIT} />}
    </div>
  );
}
