import "server-only";

import { createClient } from "@/lib/supabase/server";
import { resolveSiteText, siteTextKeys, type SiteTextKey } from "@/lib/content/site-text-defaults";

export async function getSiteTexts(): Promise<Record<SiteTextKey, string>> {
  const stored = new Map<string, string>();
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_texts").select("key,body");
    for (const row of data ?? []) stored.set(row.key, row.body);
  } catch {
    // Sem banco, ficam os textos padrão.
  }
  return Object.fromEntries(siteTextKeys.map((key) => [key, resolveSiteText(key, stored.get(key))])) as Record<
    SiteTextKey,
    string
  >;
}

export async function getSiteText(key: SiteTextKey) {
  return (await getSiteTexts())[key];
}
