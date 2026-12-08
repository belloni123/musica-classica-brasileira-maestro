import { Card } from "@/components/ui/card";
import { ExternalLink, TextWithLinks } from "@/components/ui/external-link";
import { createClient } from "@/lib/supabase/server";
import { firstRelated, safeExternalUrl, type WorkDetails } from "@/lib/catalog/types";
import { instrumentationCode, sortInstrumentationRows } from "@/lib/catalog/instrumentation";
import { formatDuration } from "@/lib/catalog/duration";
import { formulaInstruments } from "@/lib/catalog/formula";
import { portugueseInstrumentationText } from "@/lib/catalog/options";

function recordingPlatform(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, "");
  if (host === "youtube.com" || host === "youtu.be" || host === "m.youtube.com") return "Ouvir no YouTube";
  if (host === "open.spotify.com" || host === "spotify.com") return "Ouvir no Spotify";
  return "Ouvir";
}

export async function CatalogWorkDetails({ workId, durationMinutes, formationType }: {
  workId: string; durationMinutes: number | null; formationType: string | null;
}) {
  const supabase = await createClient();
  const [details, instrumentation, recordings, sources] = await Promise.all([
    supabase.rpc("get_work_details", { work_id: workId }),
    supabase.from("work_instrumentation").select("id,minimum_quantity,maximum_quantity,quantity_text,optional,doubling,role,notes,instruments!work_instrumentation_instrument_id_fkey(name)").eq("work_id", workId).order("created_at"),
    supabase.from("work_recordings").select("id,url,description").eq("work_id", workId).order("sort_order").order("created_at"),
    supabase.from("work_sources").select("id,material_type,score_available,parts_available,access_conditions,purchase_url,rental_url,perusal_score_url,source_holders(name,website)").eq("work_id", workId),
  ]);
  if ([details, instrumentation, sources, recordings].some(result => result.error)) throw new Error("Não foi possível carregar os detalhes autorizados.");
  const data = details.data as WorkDetails | null;
  const code = instrumentationCode(instrumentation.data ?? []);
  const mainSource = data?.main_source?.trim();
  const mainSourceUrl = mainSource && !/\s/.test(mainSource) ? safeExternalUrl(mainSource) : null;
  const materialSources = sources.data ?? [];
  // Formulas still under review keep their old notation in the database; show them with the ABM abbreviations anyway.
  const formula = portugueseInstrumentationText(data?.instrumentation_text?.trim() || null);
  const fromFormula = formulaInstruments(formula);
  // Strings are always shown as "Cordas", never split into violino, viola, violoncelo and contrabaixo.
  const stringNames = ["cordas", "strings", "violino", "violinos", "viola", "violas", "violoncelo", "violoncelos", "contrabaixo", "contrabaixos"];
  const isStringRow = (row: { instruments: unknown }) => stringNames.includes(firstRelated(row.instruments as { name: string } | { name: string }[] | null)?.name?.trim().toLocaleLowerCase("pt-BR") ?? "");
  const structuredRows = instrumentation.data ?? [];
  const visibleInstrumentation = sortInstrumentationRows(structuredRows.filter(row => !isStringRow(row)), row => firstRelated(row.instruments)?.name ?? "Instrumento");
  const hasStrings = structuredRows.some(isStringRow);
  return <>
    <Card>
      <h2 className="text-2xl">Informações para performance</h2>
      <dl className="mt-4 grid gap-4">
        <div><dt className="text-sm text-[var(--muted-foreground)]">Duração</dt><dd>{formatDuration(durationMinutes) ?? "Não informada"}</dd></div>
        <div><dt className="text-sm text-[var(--muted-foreground)]">Meio de execução</dt><dd>{formationType ?? "Não informado"}</dd></div>
        <div><dt className="text-sm text-[var(--muted-foreground)]">Instrumentação</dt>
          <dd className="mt-1 whitespace-pre-wrap font-mono text-lg">{formula || code || "Não informada"}</dd>
          {fromFormula ? fromFormula.length > 0 && <details className="mt-3"><summary className="cursor-pointer text-sm font-medium">Ver instrumentos</summary>
            <ul className="mt-3 grid gap-2">{fromFormula.map((item, index) => <li key={index}>
              {item.name}{item.quantity !== null ? `: ${item.quantity}` : ""}
              {item.detail && <p className="text-sm text-[var(--muted-foreground)]">{item.detail}</p>}
            </li>)}</ul>
          </details> : !!(visibleInstrumentation.length || hasStrings) && <details className="mt-3"><summary className="cursor-pointer text-sm font-medium">Ver instrumentos</summary>
            <ul className="mt-3 grid gap-2">{visibleInstrumentation.map(row => <li key={row.id}>
              {firstRelated(row.instruments)?.name ?? "Instrumento"}: {row.quantity_text || (row.minimum_quantity === null && row.maximum_quantity === null ? "quantidade não informada" : `${row.minimum_quantity ?? row.maximum_quantity}${row.maximum_quantity !== null && row.minimum_quantity !== row.maximum_quantity ? `–${row.maximum_quantity}` : ""}`)}
              {row.optional ? " · opcional" : ""}{row.doubling ? " · dobramento" : ""}{row.role ? ` · ${row.role}` : ""}
              {row.notes && <p className="text-sm text-[var(--muted-foreground)]">{row.notes}</p>}
            </li>)}{hasStrings && <li>Cordas</li>}</ul>
          </details>}
        </div>
      </dl>
      <div className="mt-6 border-t border-[var(--border)] pt-5">
        <h3 className="text-xl">Observações</h3>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--muted-foreground)]">
          {data?.performance_notes ? <TextWithLinks text={data.performance_notes} /> : "Nenhuma observação informada."}
        </p>
      </div>
    </Card>
    <Card>
      <h2 className="text-2xl">Gravações</h2>
      {recordings.data?.length ? <ul className="mt-3 grid gap-3">{recordings.data.map(recording => {
        const href = safeExternalUrl(recording.url);
        return <li key={recording.id}>
          {href ? <ExternalLink href={href}>{recordingPlatform(href)}</ExternalLink> : null}
          {href && recording.description ? " · " : null}{recording.description}
        </li>;
      })}</ul> : <p className="mt-3 text-sm text-[var(--muted-foreground)]">Não foi encontrada gravação desta obra.</p>}
    </Card>
    {(mainSource || materialSources.length > 0) && (
      <Card>
        <h2 className="text-2xl">Disponibilidade de material</h2>
        {mainSource && (
          <p className="mt-3 break-words">
            {mainSourceUrl
              ? <ExternalLink href={mainSourceUrl}>{mainSource}</ExternalLink>
              : mainSource}
          </p>
        )}
        {materialSources.map(source => <div key={source.id} className="mt-4 border-t pt-3">
          <h3>{firstRelated(source.source_holders)?.name ?? "Acervo não informado"} · {source.material_type}</h3>
          <p className="text-sm">Partitura: {source.score_available ? "disponível" : "não confirmada"} · Partes: {source.parts_available ? "disponíveis" : "não confirmadas"}</p>
          {source.access_conditions?.trim() && <p>{source.access_conditions}</p>}
          <div className="flex gap-3">{[["Consulta",source.perusal_score_url],["Compra",source.purchase_url],["Locação",source.rental_url]].map(([label,url]) => {
            const href = safeExternalUrl(url); return href ? <ExternalLink key={label} href={href}>{label}</ExternalLink> : null;
          })}</div>
        </div>)}
      </Card>
    )}
  </>;
}
