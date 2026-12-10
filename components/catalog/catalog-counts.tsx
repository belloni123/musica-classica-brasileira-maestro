import { createClient } from "@/lib/supabase/server";

type Counts = { works: number; composers: number; recordings: number };

/** Exact numbers of the published catalog, read on every visit to the home page. */
export async function CatalogCounts() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("catalog_counts");
  const counts = (Array.isArray(data) ? data[0] : data) as Counts | null;
  if (error || !counts) return null;
  const items = [
    [counts.works, "obra", "obras"],
    [counts.composers, "compositor", "compositores"],
    [counts.recordings, "gravação", "gravações"],
  ] as const;
  return (
    <dl className="grid grid-cols-3 gap-x-3 border-y border-[var(--border)] py-5 text-center">
      {items.map(([value, one, many]) => (
        <div key={many} className="grid gap-1">
          <dt className="order-2 text-xs uppercase sm:text-sm sm:tracking-wide text-[var(--muted-foreground)]">{value === 1 ? one : many}</dt>
          <dd className="order-1 font-serif text-4xl leading-none text-[var(--foreground-strong)] sm:text-5xl">{value.toLocaleString("pt-BR")}</dd>
        </div>
      ))}
    </dl>
  );
}
