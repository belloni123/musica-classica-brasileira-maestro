import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { CatalogCounts } from "@/components/catalog/catalog-counts";

// A chamada "Ainda não tem cadastro?" depende de quem está vendo a página,
// e os números do catálogo são lidos a cada visita.
export const dynamic = "force-dynamic";

const introVideo = "https://player.vimeo.com/video/1247836653?h=e53ef1da29&dnt=1";

const introduction = [
  "O Brasil Orquestral é um guia de referência do repertório orquestral brasileiro, uma ferramenta criada para auxiliar no dia a dia de regentes, arquivistas, comissões artísticas e demais profissionais que lidam com programação e planejamento de concertos e temporadas.",
  "Cada obra vem com as informações essenciais para se montar um programa de concerto: duração, instrumentação detalhada, localização do material, entre outras. A consulta pode ser feita de diferentes maneiras. Na busca simples, pode-se pesquisar diretamente por compositor ou título de uma obra. Na busca avançada, é possível refinar a consulta a partir de vários parâmetros, como faixa de duração, instrumentação específica, período de composição, região ou estado de nascimento do compositor e muito mais.",
  "Concebido pelo maestro Thiago Santos como parte de sua pesquisa de Doutorado Profissional em Música na Universidade Federal do Rio de Janeiro, o Brasil Orquestral parte de um recorte preciso. Nesta primeira etapa, estão disponíveis informações sobre obras compostas entre 1790 e as primeiras décadas do século XX. São 27 compositores e cerca de 350 títulos levantados, dos quais mais de 100 já estão disponíveis para consulta. A música sacra, abundante no período colonial brasileiro, por enquanto ficou de fora. Das óperas, foram incluídos apenas os números puramente orquestrais, como aberturas, prelúdios e intermezzos.",
  "Esse repertório, portanto, representa uma primeira fase da produção orquestral brasileira, em muitos casos, obras e compositores pouco frequentes nos programas de concerto.",
  "Espera-se, assim, que a ferramenta possa contribuir tanto para a inclusão de novas obras quanto para a retomada de outras nas temporadas das orquestras.",
];

export default async function HomePage() {
  const user = await getCurrentUser();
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
        {introduction.map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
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
