import { brazilianStates } from "@/lib/catalog/composers";
import { describeQuantity, quantityMode, searchInstruments, searchInstrumentLabels } from "@/lib/catalog/instrumentation";

export type FilterTag = { key: string; label: string; href: string };

const textLabels: Record<string, string> = {
  compositor: "Compositor",
  nacionalidade: "Nacionalidade",
  regiao_brasileira: "Região",
  genero: "Gênero",
  nascimento_de: "Nascido a partir de",
  nascimento_ate: "Nascido até",
  falecimento_de: "Falecido a partir de",
  falecimento_ate: "Falecido até",
  titulo: "Título",
  composicao_de: "Composta a partir de",
  composicao_ate: "Composta até",
  duracao_de: "Duração mínima (min)",
  duracao_ate: "Duração máxima (min)",
  formacao: "Tipo de orquestra",
  solista_instrumental: "Solista",
  solista_vocal: "Voz",
};
const checkLabels: Record<string, string> = { solista: "Com solista", coro: "Com coro", sem_coro: "Sem coro", com_gravacao: "Com gravação", sem_gravacao: "Sem gravação" };

function hrefWithout(path: string, params: Record<string, string | undefined>, remove: string[]) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (!value || key === "pagina" || remove.includes(key)) continue;
    query.set(key, value);
  }
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}

/** One tag per filter in use, each with a link that removes only that filter. */
export function filterTags(path: string, params: Record<string, string | undefined>): FilterTag[] {
  const tags: FilterTag[] = [];
  for (const [key, label] of Object.entries(textLabels)) {
    const value = params[key]?.trim();
    if (value) tags.push({ key, label: `${label}: ${value}`, href: hrefWithout(path, params, [key]) });
  }
  const state = brazilianStates.find(([, code]) => code === params.estado_nascimento);
  if (state) tags.push({ key: "estado_nascimento", label: `Estado: ${state[0]}`, href: hrefWithout(path, params, ["estado_nascimento"]) });
  for (const [key, label] of Object.entries(checkLabels)) {
    if (params[key] === "on" || params[key] === "true") tags.push({ key, label, href: hrefWithout(path, params, [key]) });
  }
  const mode = quantityMode(params.modo);
  for (const instrument of searchInstruments) {
    const raw = params[`qtd_${instrument.key}`]?.trim();
    if (!raw) continue;
    let text: string | null = null;
    try {
      text = describeQuantity(instrument.key, raw, mode);
    } catch {
      text = `${searchInstrumentLabels[instrument.key].label}: ${raw}`;
    }
    if (text) {
      tags.push({
        key: `qtd_${instrument.key}`,
        label: text,
        href: hrefWithout(path, params, [`qtd_${instrument.key}`, `op_${instrument.key}`]),
      });
    }
  }
  return tags;
}
