import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { CatalogCounts } from "@/components/catalog/catalog-counts";
import { getSiteText } from "@/lib/content/site-texts";

// A chamada "Ainda não tem cadastro?" depende de quem está vendo a página,
// e os números do catálogo e a apresentação (editável no painel) são lidos a cada visita.
export const dynamic = "force-dynamic";

const introVideo = "https://player.vimeo.com/video/1247836653?h=e53ef1da29&dnt=1";

export default async function HomePage() {
  const [user, intro] = await Promise.all([getCurrentUser(), getSiteText("home_intro")]);
  const introduction = intro.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  return (
    <section aria-labelledby="apresentacao" className="mx-auto grid w-full max-w-4xl gap-8 pb-2">
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--navy)]">
        <iframe
          allow="fullscreen; picture-in-picture; clipboard-write; encrypted-media"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
          referrerPolicy="strict-origin-when-cross-origin"
          src={introVideo}
          title="Apresentação do Brasil Orquestral"
        />
      </div>
      <CatalogCounts />
      <div className="grid gap-4 text-[1.0625rem] leading-relaxed text-[var(--foreground)]">
        <h1 className="font-serif text-[1.9rem] leading-tight" id="apresentacao">Sobre o Brasil Orquestral</h1>
        {introduction.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
      {user ? null : (
        <div className="flex flex-col gap-4 border border-[var(--border)] bg-[var(--panel-blue)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground-strong)]">Ainda não tem cadastro?</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--muted-foreground)]">
              Crie sua conta gratuita e veja todos os detalhes das obras.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button asChild>
              <Link href="/cadastro">Criar conta</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/entrar">Já tenho conta</Link>
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
