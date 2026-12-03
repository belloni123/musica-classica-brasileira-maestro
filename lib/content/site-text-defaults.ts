// Textos que o administrador edita no painel (Textos do site).
// Os valores abaixo valem enquanto ninguém salvou outro texto.
export const siteTextKeys = ["signup_intro", "welcome_message"] as const;

export type SiteTextKey = (typeof siteTextKeys)[number];

export const siteTextLabels: Record<SiteTextKey, { label: string; help: string }> = {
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
  signup_intro:
    "Crie sua conta gratuita para consultar os detalhes de todas as obras do Brasil Orquestral: instrumentação, duração, edições, gravações e mais.",
  welcome_message:
    "Boas-vindas ao Brasil Orquestral! Sua conta está pronta e você já tem acesso completo ao catálogo. Comece pela busca simples ou pela busca avançada.",
};

export const SITE_TEXT_MAX_LENGTH = 2000;

export function isSiteTextKey(value: string): value is SiteTextKey {
  return (siteTextKeys as readonly string[]).includes(value);
}

export function resolveSiteText(key: SiteTextKey, stored?: string | null) {
  const text = stored?.trim();
  return text ? text : siteTextDefaults[key];
}
