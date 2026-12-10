"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { insertAuditLog } from "@/lib/admin/logging";
import { requireSuperAdminAccess } from "@/lib/auth/session";
import { SITE_TEXT_MAX_LENGTH, siteTextKeys } from "@/lib/content/site-text-defaults";
import { createClient } from "@/lib/supabase/server";

export async function saveSiteTexts(formData: FormData) {
  const { user } = await requireSuperAdminAccess();
  const rows = siteTextKeys.map((key) => ({
    key,
    body: String(formData.get(key) ?? "").replace(/\r\n/g, "\n").trim(),
    updated_by: user.id,
  }));
  if (rows.some((row) => row.body.length > SITE_TEXT_MAX_LENGTH)) redirect("/admin/textos?error=tamanho");

  const supabase = await createClient();
  const { error } = await supabase.from("site_texts").upsert(rows, { onConflict: "key" });
  if (error) redirect("/admin/textos?error=salvar");
  await insertAuditLog(supabase, user.id, "site_texts.updated", "site_texts", "cadastro", {
    keys: rows.map((row) => row.key),
  }).catch(() => undefined);

  revalidatePath("/");
  revalidatePath("/cadastro");
  revalidatePath("/minha-conta");
  revalidatePath("/admin/textos");
  redirect("/admin/textos?salvo=1");
}
