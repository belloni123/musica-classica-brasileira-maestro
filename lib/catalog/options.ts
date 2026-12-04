export const orchestraTypes = [
  "Orquestra de cordas",
  "Orquestra de câmara",
  "Orquestra sinfônica",
] as const;

export const brazilianRegions = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"] as const;

export const choirVoices = ["Soprano", "Contralto", "Tenor", "Baixo"] as const;

export function compositionYearLabel(start?: number | null, end?: number | null, text?: string | null) {
  if (start != null && end != null && start !== end) return `${start}–${end}`;
  return String(start ?? end ?? (text?.trim() || "s/d"));
}

const word = (pattern: string) => new RegExp(`(?<![\\p{L}\\d-])(?:${pattern})(?![\\p{L}\\d-])`, "giu");

/**
 * Normalizes an instrumentation formula to the platform's Daniels-style rules (docs/abreviaturas-abm.md):
 * lowercase "cordas" and "timp", hyphenated compound abbreviations, " — " between groups and
 * square brackets for section division (never parentheses when the content is already split).
 */
export function portugueseInstrumentationText<T extends string | null>(value: T): T {
  if (value === null) return value;
  return value
    .replace(/\r\n?/g, "\n")
    .replace(word("str|cordas"), "cordas")
    .replace(word("tmp|tp|timp"), "timp")
    .replace(word("pic|picc"), "picc")
    .replace(word("clb|cln|cl[ .]bx|clarone"), "cl-bx")
    .replace(word("tbn[ .]bx"), "tbn-bx")
    .replace(word("eh"), "ci")
    .replace(word("cornet"), "cnt")
    .replace(word("pratos|prats"), "prato")
    .replace(word("bomb|bumbo"), "bombo")
    .replace(/(?<=\S) - (?=\S)/g, " — ")
    .replace(/(\d)\(([^()\s]*[./][^()\s]*)\)/g, "$1[$2]")
    .replace(/^perc\.?\s*:\s*/gimu, "perc: ") as T;
}
