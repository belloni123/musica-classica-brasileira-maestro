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

/** Formula abbreviations used by the platform: "Cordas" (never "str") and "timp" (never "tmp" or "tp"). */
export function portugueseInstrumentationText<T extends string | null>(value: T): T {
  if (value === null) return value;
  return value
    .replace(/(?<![\p{L}\d])str(?![\p{L}\d])/giu, "Cordas")
    .replace(/(?<![\p{L}\d])(?:tmp|tp|timp)(?![\p{L}\d])/giu, "timp") as T;
}
