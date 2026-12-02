import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

const archiveSource =
  "https://commons.wikimedia.org/wiki/File:Orquestra_sinf%C3%B4nica_no_Campo_de_S%C3%A3o_Crist%C3%B3v%C3%A3o.jpg";

const introVideo = "https://player.vimeo.com/video/1247836653?h=e53ef1da29&dnt=1";

const introduction = [
  "O Brasil Orquestral é um guia de referência do repertório orquestral brasileiro, uma ferramenta criada para auxiliar no dia a dia de regentes, arquivistas, comissões artísticas e demais profissionais que lidam com programação e planejamento de concertos e temporadas.",
  "Cada obra vem com as informações essenciais para se montar um programa de concerto: duração, instrumentação detalhada, localização do material, entre outras. A consulta pode ser feita de diferentes maneiras. Na busca simples, pode-se pesquisar diretamente por compositor ou título de uma obra. Na busca avançada, é possível refinar a consulta a partir de vários parâmetros, como faixa de duração, instrumentação específica, período de composição, região ou estado de nascimento do compositor e muito mais.",
  "Concebido como projeto de doutorado, o Brasil Orquestral parte de um recorte preciso. Nesta primeira etapa, estão disponíveis informações sobre obras compostas entre 1790 e as primeiras décadas do século XX. São 27 compositores e cerca de 350 títulos levantados, dos quais mais de 100 já estão disponíveis para consulta. A música sacra, abundante no período colonial brasileiro, por enquanto ficou de fora. Das óperas, foram incluídos apenas os números puramente orquestrais, como aberturas, prelúdios e intermezzos.",
  "Esse repertório, portanto, representa uma primeira fase da produção orquestral brasileira, em muitos casos, obras e compositores pouco frequentes nos programas de concerto.",
  "Espera-se, assim, que a ferramenta possa contribuir tanto para a inclusão de novas obras quanto para a retomada de outras nas temporadas das orquestras.",
];

export default function HomePage() {
  return (
    <div className="grid gap-9 pb-2 sm:gap-12">
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-12 xl:gap-16">
        <div className="lg:pb-8">
          <h1 className="max-w-[11ch] text-[clamp(2.6rem,5vw,4.6rem)] leading-[1.02] font-normal tracking-[-0.04em]">
            A música brasileira <span className="whitespace-nowrap">de concerto</span>
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-8">
            <Button asChild className="rounded-sm" size="lg">
              <Link href="/buscar">
                <Search size={16} aria-hidden="true" />
                Buscar repertório
              </Link>
            </Button>
            <Link
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-current"
              href="/busca-avancada"
            >
              Busca avançada
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <figure className="min-w-0">
          <picture>
            <source
              sizes="(min-width: 1280px) 704px, (min-width: 1024px) 58vw, (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)"
              srcSet="/catalogo/orquestra-sinfonica-brasileira-1952-800.webp 800w, /catalogo/orquestra-sinfonica-brasileira-1952.webp 1600w"
              type="image/webp"
            />
            <Image
              alt="Maestro e músicos da Orquestra Sinfônica Brasileira durante um concerto ao ar livre, diante de uma multidão."
              className="h-auto w-full bg-[var(--ivory)]"
              fetchPriority="high"
              height={1156}
              loading="eager"
              src="/catalogo/orquestra-sinfonica-brasileira-1952.webp"
              unoptimized
              width={1600}
            />
          </picture>
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[var(--border)] py-2.5 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
            <span>Orquestra Sinfônica Brasileira · Rio de Janeiro, 1952</span>
            <a className="!underline underline-offset-4" href={archiveSource}>Arquivo Nacional</a>
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="apresentacao" className="mx-auto grid w-full max-w-4xl gap-8">
        <div className="relative aspect-video w-full overflow-hidden bg-[var(--navy)]">
          <iframe
            allow="fullscreen; picture-in-picture; clipboard-write; encrypted-media"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            src={introVideo}
            title="Apresentação do Brasil Orquestral"
          />
        </div>
        <div className="grid gap-4 text-[1.0625rem] leading-relaxed text-[var(--foreground)]">
          <h2 className="font-serif text-[1.9rem] leading-tight" id="apresentacao">Sobre o Brasil Orquestral</h2>
          {introduction.map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
        </div>
      </section>
    </div>
  );
}
