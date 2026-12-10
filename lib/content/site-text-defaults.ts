// Textos que o administrador edita no painel (Textos do site).
// Os valores abaixo valem enquanto ninguém salvou outro texto.
export const siteTextKeys = ["home_intro", "signup_intro", "welcome_message"] as const;

export type SiteTextKey = (typeof siteTextKeys)[number];

export const siteTextLabels: Record<SiteTextKey, { label: string; help: string }> = {
  home_intro: {
    label: "Apresentação da página inicial",
    help: "Texto abaixo de \"Sobre o Brasil Orquestral\". Separe os parágrafos com uma linha em branco.",
  },
  signup_intro: {
    label: "Texto da página de cadastro",
    help: "Aparece acima do formulário de cadastro.",
  },
  welcome_message: {
    label: "Mensagem de boas-vindas",
    help: "Aparece logo depois que a pessoa cria a conta.",
  },
};

export const siteTextDefaults: Record<SiteTextKey, string> = {
  home_intro: [
    "O Brasil Orquestral é um guia de referência do repertório orquestral brasileiro, uma ferramenta criada para auxiliar no dia a dia de regentes, arquivistas, comissões artísticas e demais profissionais que lidam com programação e planejamento de concertos e temporadas.",
    "Cada obra vem com as informações essenciais para se montar um programa de concerto: duração, instrumentação detalhada, localização do material, entre outras. A consulta pode ser feita de diferentes maneiras. Na busca simples, pode-se pesquisar diretamente por compositor ou título de uma obra. Na busca avançada, é possível refinar a consulta a partir de vários parâmetros, como faixa de duração, instrumentação específica, período de composição, região ou estado de nascimento do compositor e muito mais.",
    "Concebido pelo maestro Thiago Santos como parte de sua pesquisa de Doutorado Profissional em Música na Universidade Federal do Rio de Janeiro, o Brasil Orquestral parte de um recorte preciso. Nesta primeira etapa, estão disponíveis informações sobre obras compostas entre 1790 e as primeiras décadas do século XX. São 27 compositores e cerca de 350 títulos levantados, dos quais mais de 100 já estão disponíveis para consulta. A música sacra, abundante no período colonial brasileiro, por enquanto ficou de fora. Das óperas, foram incluídos apenas os números puramente orquestrais, como aberturas, prelúdios e intermezzos.",
    "Esse repertório, portanto, representa uma primeira fase da produção orquestral brasileira, em muitos casos, obras e compositores pouco frequentes nos programas de concerto.",
    "Espera-se, assim, que a ferramenta possa contribuir tanto para a inclusão de novas obras quanto para a retomada de outras nas temporadas das orquestras.",
  ].join("\n\n"),
  signup_intro:
    "Crie sua conta gratuita para consultar os detalhes de todas as obras do Brasil Orquestral: instrumentação, duração, edições, gravações e mais.",
  welcome_message:
    "Boas-vindas ao Brasil Orquestral! Sua conta está pronta e você já tem acesso completo ao catálogo. Comece pela busca simples ou pela busca avançada.",
};

export const SITE_TEXT_MAX_LENGTH = 5000;

export function isSiteTextKey(value: string): value is SiteTextKey {
  return (siteTextKeys as readonly string[]).includes(value);
}

export function resolveSiteText(key: SiteTextKey, stored?: string | null) {
  const text = stored?.trim();
  return text ? text : siteTextDefaults[key];
}
