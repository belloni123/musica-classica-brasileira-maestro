"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { enforceAuthRateLimit, keepMinimumAuthResponseTime } from "@/lib/security/auth-guards";
import { isHoneypotFilled, normalizeEmail } from "@/lib/security/request";
import { createClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { parseSignUpFormData, passwordRule, SELF_SIGN_UP_ROLE } from "@/lib/validators/sign-up";
import { getCurrentProfile, hasEditorialAccess } from "@/lib/auth/session";
import { publicEnv } from "@/lib/env";
import { safeOAuthReturnPath } from "@/lib/integrations/oauth";

const signInSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(256),
});

const resetPasswordSchema = z.object({
  email: z.string().email().max(254),
});

export async function signIn(formData: FormData) {
  const startedAt = Date.now();
  const next = safeOAuthReturnPath(formData.get("next"));
  const failure = (code: string) => `/entrar?error=${code}${next ? `&next=${encodeURIComponent(next)}` : ""}`;
  if (isHoneypotFilled(formData)) {
    await keepMinimumAuthResponseTime(startedAt);
    redirect(failure("credenciais"));
  }

  const parsed = signInSchema.safeParse({
    email: normalizeEmail(formData.get("email")),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    await keepMinimumAuthResponseTime(startedAt);
    redirect(failure("credenciais"));
  }

  const rateLimit = await enforceAuthRateLimit("sign-in", parsed.data.email);
  if (!rateLimit.allowed) {
    await keepMinimumAuthResponseTime(startedAt);
    redirect(failure("limite"));
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    await keepMinimumAuthResponseTime(startedAt);
    redirect(failure("credenciais"));
  }

  revalidatePath("/", "layout");
  if (next) redirect(next);
  const profile = await getCurrentProfile();
  redirect(hasEditorialAccess(profile) ? "/admin/dashboard" : "/minha-conta");
}

export async function signUp(formData: FormData) {
  const startedAt = Date.now();
  const failure = async (code: string): Promise<never> => {
    await keepMinimumAuthResponseTime(startedAt);
    redirect(`/cadastro?error=${code}`);
  };

  if (isHoneypotFilled(formData)) {
    await keepMinimumAuthResponseTime(startedAt);
    redirect("/entrar");
  }

  const parsed = parseSignUpFormData(formData);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return failure(field === "confirmation" ? "confirmacao" : field === "password" ? "senha" : "validacao");
  }
  const input = parsed.data;

  const rateLimit = await enforceAuthRateLimit("sign-up", input.email);
  if (!rateLimit.allowed) return failure("limite");

  let adminClient: ReturnType<typeof createSupabaseAdminClient>;
  try {
    adminClient = createSupabaseAdminClient();
  } catch {
    return failure("indisponivel");
  }

  // Sem confirmação de e-mail por enquanto: a conta já nasce confirmada.
  const { data, error } = await adminClient.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.fullName, signed_up_by: "self" },
  });
  if (error || !data.user) {
    return failure(error?.status === 422 || /already/i.test(error?.message ?? "") ? "duplicado" : "indisponivel");
  }

  const { error: profileError } = await adminClient.from("profiles").upsert({
    id: data.user.id,
    email: input.email,
    full_name: input.fullName,
    role: SELF_SIGN_UP_ROLE,
    status: "active",
  });
  if (profileError) {
    await adminClient.auth.admin.deleteUser(data.user.id);
    return failure("indisponivel");
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });
  await keepMinimumAuthResponseTime(startedAt);
  if (signInError) redirect("/entrar?cadastro=criado");

  revalidatePath("/", "layout");
  redirect("/minha-conta?bem-vindo=1");
}

export async function signOut() {
  const supabase = await createClient();

  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function resetPassword(formData: FormData) {
  const startedAt = Date.now();
  if (isHoneypotFilled(formData)) {
    await keepMinimumAuthResponseTime(startedAt);
    redirect("/entrar?reset=enviado");
  }

  const parsed = resetPasswordSchema.safeParse({
    email: normalizeEmail(formData.get("email")),
  });

  if (!parsed.success) {
    await keepMinimumAuthResponseTime(startedAt);
    redirect("/entrar?reset=enviado");
  }

  const rateLimit = await enforceAuthRateLimit("reset-password", parsed.data.email);
  if (!rateLimit.allowed) {
    await keepMinimumAuthResponseTime(startedAt);
    redirect("/entrar?reset=enviado");
  }

  const supabase = await createClient();

  const siteUrl = publicEnv.NEXT_PUBLIC_SITE_URL ?? "https://obras.maestrothiagosantos.com.br";
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: new URL("/auth/callback", siteUrl).toString(),
  });
  await keepMinimumAuthResponseTime(startedAt);
  redirect("/entrar?reset=enviado");
}

export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");
  if (password !== confirmation || !passwordRule.safeParse(password).success) {
    redirect("/nova-senha?error=validacao");
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/recuperar-senha?error=sessao");
  const limit = await enforceAuthRateLimit("reset-password", user.id);
  if (!limit.allowed) redirect("/nova-senha?error=limite");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/nova-senha?error=atualizacao");
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/entrar?reset=concluido");
}
