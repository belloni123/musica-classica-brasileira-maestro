"use server";

import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const authorizationId = /^[A-Za-z0-9_-]{1,128}$/;

async function decide(formData: FormData, approve: boolean) {
  const id = String(formData.get("authorization_id") ?? "");
  if (!authorizationId.test(id)) redirect("/oauth/autorizar?erro=pedido");

  const profile = await getCurrentProfile();
  if (!profile) redirect(`/entrar?next=${encodeURIComponent(`/oauth/autorizar?authorization_id=${id}`)}`);
  if (approve && profile.status !== "active") redirect(`/oauth/autorizar?authorization_id=${id}`);

  const supabase = await createClient();
  const { data, error } = approve
    ? await supabase.auth.oauth.approveAuthorization(id, { skipBrowserRedirect: true })
    : await supabase.auth.oauth.denyAuthorization(id, { skipBrowserRedirect: true });
  if (error || !data?.redirect_url) redirect("/oauth/autorizar?erro=pedido");
  redirect(data.redirect_url);
}

export async function approveOAuth(formData: FormData) {
  await decide(formData, true);
}

export async function denyOAuth(formData: FormData) {
  await decide(formData, false);
}
