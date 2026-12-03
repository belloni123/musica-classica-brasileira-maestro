import Link from "next/link";
import { signOut } from "@/lib/auth/actions";
import {
  getCurrentProfile,
  hasCompleteCatalogAccess,
  hasEditorialAccess,
  requireAuthenticatedUser,
} from "@/lib/auth/session";
import { roleLabels } from "@/lib/permissions/roles";
import { getSiteText } from "@/lib/content/site-texts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type AccountPageProps = {
  searchParams: Promise<{ "bem-vindo"?: string }>;
};

const statusLabels: Record<string, string> = { active: "Ativa", blocked: "Bloqueada" };

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const user = await requireAuthenticatedUser();
  const params = await searchParams;
  const welcome = params["bem-vindo"] === "1" ? await getSiteText("welcome_message") : null;
  const profile = await getCurrentProfile();
  const canAccessCatalog = hasCompleteCatalogAccess(profile);
  const canAccessAdmin = hasEditorialAccess(profile);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-semibold">Minha conta</h1>
        <p className="mt-2 text-[var(--muted-foreground)]">
          Seu acesso ao catálogo e às áreas internas da plataforma.
        </p>
      </div>
      {welcome ? (
        <Card className="border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_6%,var(--surface))]" role="status">
          <h2 className="text-xl font-semibold text-[var(--foreground-strong)]">Conta criada</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-6">{welcome}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href="/buscar">Busca simples</Link>
            </Button>
            <Button asChild size="sm" variant="secondary">
              <Link href="/busca-avancada">Busca avançada</Link>
            </Button>
          </div>
        </Card>
      ) : null}
      <Card>
        <dl className="grid gap-3 text-sm md:grid-cols-2">
          <div>
            <dt className="text-[var(--muted-foreground)]">Email</dt>
            <dd>{user.email ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-[var(--muted-foreground)]">Nome</dt>
            <dd>{profile?.full_name ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-[var(--muted-foreground)]">Papel</dt>
            <dd>{profile?.role ? roleLabels[profile.role] : roleLabels.user}</dd>
          </div>
          <div>
            <dt className="text-[var(--muted-foreground)]">Status</dt>
            <dd>{profile?.status ? (statusLabels[profile.status] ?? profile.status) : "Perfil pendente"}</dd>
          </div>
        </dl>
        <div className="mt-5 flex flex-wrap gap-2">
          <Badge tone={canAccessCatalog ? "success" : "warning"}>
            {canAccessCatalog ? "Catálogo completo liberado" : "Acesso básico"}
          </Badge>
          {canAccessAdmin ? <Badge tone="info">Painel editorial liberado</Badge> : null}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/obras">Ver obras</Link>
          </Button>
          {canAccessAdmin ? (
            <Button asChild variant="secondary">
              <Link href="/admin/dashboard">Abrir painel</Link>
            </Button>
          ) : null}
          <form action={signOut}>
            <Button type="submit" variant="secondary">
              Sair
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
