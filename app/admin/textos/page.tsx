import { AdminNav } from "@/components/layout/admin-nav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { saveSiteTexts } from "@/app/admin/textos/actions";
import { requireSuperAdminAccess } from "@/lib/auth/session";
import { SITE_TEXT_MAX_LENGTH, siteTextDefaults, siteTextKeys, siteTextLabels } from "@/lib/content/site-text-defaults";
import { getSiteTexts } from "@/lib/content/site-texts";

type PageProps = {
  searchParams: Promise<{ salvo?: string; error?: string }>;
};

const errorMessages: Record<string, string> = {
  tamanho: `Cada texto pode ter até ${SITE_TEXT_MAX_LENGTH} caracteres.`,
  salvar: "Não foi possível salvar agora. Tente novamente.",
};

export default async function AdminSiteTextsPage({ searchParams }: PageProps) {
  await requireSuperAdminAccess();
  const params = await searchParams;
  const texts = await getSiteTexts();
  const errorMessage = params.error ? errorMessages[params.error] : null;

  return (
    <>
      <AdminNav />
      <section className="grid flex-1 gap-6">
        <div>
          <h1 className="text-3xl font-semibold">Textos do site</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">
            A apresentação da página inicial e as mensagens para quem se cadastra. Deixe um campo vazio para voltar ao texto padrão.
          </p>
        </div>
        <Card>
          <form action={saveSiteTexts} className="grid gap-6">
            {params.salvo === "1" ? (
              <p className="rounded-md border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm" role="status">
                Textos salvos. Já estão no ar.
              </p>
            ) : null}
            {errorMessage ? (
              <p className="rounded-md border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm text-[var(--accent)]" role="alert">
                {errorMessage}
              </p>
            ) : null}
            {siteTextKeys.map((key) => (
              <label className="grid gap-2 text-sm font-medium" key={key}>
                {siteTextLabels[key].label}
                <span className="text-xs font-normal text-[var(--muted-foreground)]">{siteTextLabels[key].help}</span>
                <textarea
                  className={`${key === "home_intro" ? "min-h-96" : "min-h-32"} rounded-md border border-[var(--border-strong)] bg-white px-3 py-2 text-sm font-normal leading-6 outline-none focus-visible:shadow-[var(--focus-shadow)]`}
                  defaultValue={texts[key]}
                  maxLength={SITE_TEXT_MAX_LENGTH}
                  name={key}
                  placeholder={siteTextDefaults[key]}
                />
              </label>
            ))}
            <div>
              <Button type="submit">Salvar textos</Button>
            </div>
          </form>
        </Card>
      </section>
    </>
  );
}
