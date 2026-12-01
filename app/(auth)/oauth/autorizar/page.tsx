import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { approveOAuth, denyOAuth } from "./actions";

export const metadata: Metadata = { title: "Autorizar acesso", robots: { index: false } };

type Props = { searchParams: Promise<{ authorization_id?: string; erro?: string }> };

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-md gap-6">
      <h1 className="text-3xl font-semibold leading-tight text-[var(--foreground-strong)]">{title}</h1>
      <Card className="p-6 text-sm leading-6 text-[var(--foreground)]">{children}</Card>
    </div>
  );
}

export default async function AuthorizePage({ searchParams }: Props) {
  const { authorization_id: id, erro } = await searchParams;
  if (erro || !id || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
    return (
      <Message title="Pedido de acesso inválido">
        Este pedido expirou ou não é válido. Volte ao aplicativo que pediu o acesso, como o Claude, e conecte novamente.
      </Message>
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect(`/entrar?next=${encodeURIComponent(`/oauth/autorizar?authorization_id=${id}`)}`);

  const profile = await getCurrentProfile();
  if (profile?.status !== "active") {
    return (
      <Message title="Conta sem acesso">
        A conexão com aplicativos externos exige uma conta ativa no Brasil Orquestral. Fale com a administração da plataforma.
      </Message>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(id);
  if (error || !data) {
    return (
      <Message title="Pedido de acesso inválido">
        Este pedido expirou ou não é válido. Volte ao aplicativo que pediu o acesso, como o Claude, e conecte novamente.
      </Message>
    );
  }
  if ("redirect_url" in data) redirect(data.redirect_url);

  const clientName = data.client.name || "Aplicativo sem nome";
  const destination = (() => {
    try { return new URL(data.redirect_uri).host; } catch { return data.redirect_uri; }
  })();
  const canImport = profile.role === "editor" || profile.role === "admin";

  return (
    <div className="mx-auto grid w-full max-w-md gap-6">
      <div>
        <p className="mb-3 text-sm text-[var(--accent)]">Conexão externa</p>
        <h1 className="text-3xl font-semibold leading-tight text-[var(--foreground-strong)]">
          Autorizar {clientName}?
        </h1>
      </div>
      <Card className="grid gap-4 p-6 text-sm leading-6 text-[var(--foreground)]">
        <p>
          <strong>{clientName}</strong> quer acessar o Brasil Orquestral com a sua conta <strong>{data.user.email}</strong>.
          Depois da autorização, o acesso volta para <strong>{destination}</strong>.
        </p>
        <div>
          <p className="font-medium">O aplicativo poderá:</p>
          <ul className="mt-1 list-disc pl-5">
            <li>consultar obras, compositores e maestros publicados;</li>
            {canImport ? <li>preparar e aplicar importações no catálogo, com as permissões da sua conta.</li> : null}
          </ul>
        </div>
        <p className="text-[var(--muted-foreground)]">
          Autorize somente se foi você quem acabou de pedir esta conexão. Para encerrar o acesso depois, remova o conector no
          aplicativo ou peça a desativação da conta.
        </p>
        <div className="flex flex-wrap gap-3">
          <form action={approveOAuth}>
            <input type="hidden" name="authorization_id" value={id} />
            <Button type="submit">Autorizar</Button>
          </form>
          <form action={denyOAuth}>
            <input type="hidden" name="authorization_id" value={id} />
            <Button type="submit" variant="secondary">Recusar</Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
