type ComposerName = { display_name: string; canonical_name: string; surname?: string | null; entry_name?: string | null };

export const brazilianStates = [
  ["Acre", "AC"], ["Alagoas", "AL"], ["Amapá", "AP"], ["Amazonas", "AM"], ["Bahia", "BA"],
  ["Ceará", "CE"], ["Distrito Federal", "DF"], ["Espírito Santo", "ES"], ["Goiás", "GO"],
  ["Maranhão", "MA"], ["Mato Grosso", "MT"], ["Mato Grosso do Sul", "MS"], ["Minas Gerais", "MG"],
  ["Pará", "PA"], ["Paraíba", "PB"], ["Paraná", "PR"], ["Pernambuco", "PE"], ["Piauí", "PI"],
  ["Rio de Janeiro", "RJ"], ["Rio Grande do Norte", "RN"], ["Rio Grande do Sul", "RS"],
  ["Rondônia", "RO"], ["Roraima", "RR"], ["Santa Catarina", "SC"], ["São Paulo", "SP"],
  ["Sergipe", "SE"], ["Tocantins", "TO"],
] as const;

// The editorial display heading takes precedence (e.g. Garcia, José Maurício Nunes).
export function composerSortName(composer: ComposerName) {
  if (composer.entry_name?.trim()) return composer.entry_name.trim();
  const display = composer.display_name.trim();
  return display.includes(",") ? display : `${composer.surname?.trim() || display || composer.canonical_name}, ${display}`;
}

export function composerIndexLetter(composer: ComposerName) {
  return composerSortName(composer).normalize("NFD").replace(/\p{Diacritic}/gu, "").charAt(0).toUpperCase();
}

export function sortComposers<T extends ComposerName>(composers: T[], letter = "") {
  const collator = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });
  return composers.filter(composer => !letter || composerIndexLetter(composer) === letter)
    .sort((a, b) => collator.compare(composerSortName(a), composerSortName(b)));
}

const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function composerBirthplace(city?: string | null, state?: string | null) {
  const rawState = state?.trim() || "";
  const uf = brazilianStates.find(([name, code]) => normalize(name) === normalize(rawState) || code.toLowerCase() === rawState.toLowerCase())?.[1] || rawState;
  return [city?.trim(), uf].filter(Boolean).join(" — ") || "Naturalidade não informada";
}

/** Heading of a composer entry: the full name, surname first (Valle, Francisco Magalhães do). */
export function composerEntryName(composer: ComposerName) {
  return composer.entry_name?.trim() || composer.display_name;
}

type ComposerLife = {
  birth_date?: string | null; birth_year?: number | null; birth_city?: string | null; birth_date_text?: string | null;
  death_date?: string | null; death_year?: number | null; death_city?: string | null; death_date_text?: string | null;
};

const months = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function lifeDate(date?: string | null, year?: number | null) {
  const match = date?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${Number(match[3])} de ${months[Number(match[2]) - 1]} de ${match[1]}`;
  return year ? String(year) : "";
}

// A text date ("8 ou 16 de março de 1794") keeps two well-founded but conflicting dates.
function lifeEvent(city?: string | null, date?: string | null, year?: number | null, text?: string | null) {
  return [city?.trim(), text?.trim() || lifeDate(date, year)].filter(Boolean).join(", ") || "?";
}

/** Life dates in the advisor's pattern: (Juiz de Fora, 20 de março de 1869 – Juiz de Fora, 10 de outubro de 1906). */
export function composerLifeSpan(composer: ComposerLife) {
  const birth = lifeEvent(composer.birth_city, composer.birth_date, composer.birth_year, composer.birth_date_text);
  const death = lifeEvent(composer.death_city, composer.death_date, composer.death_year, composer.death_date_text);
  if (birth === "?" && death === "?") return "";
  return `(${birth} – ${death})`;
}
