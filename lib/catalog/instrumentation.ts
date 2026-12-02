export const orchestralInstruments = [
  { key: "flautas", name: "Flauta", label: "Flautas" },
  { key: "oboes", name: "Oboé", label: "Oboés" },
  { key: "clarinetes", name: "Clarinete", label: "Clarinetes" },
  { key: "fagotes", name: "Fagote", label: "Fagotes" },
  { key: "trompas", name: "Trompa", label: "Trompas" },
  { key: "trompetes", name: "Trompete", label: "Trompetes" },
  { key: "trombones", name: "Trombone", label: "Trombones" },
  { key: "tubas", name: "Tuba", label: "Tubas" },
] as const;

type Instrument = { name: string };
export type InstrumentationRow = {
  minimum_quantity: number | null;
  maximum_quantity: number | null;
  quantity_text: string | null;
  optional?: boolean;
  doubling?: boolean;
  role?: string | null;
  instruments: Instrument | Instrument[] | null;
};
const normalized = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
export function instrumentName(row: InstrumentationRow) {
  return (Array.isArray(row.instruments) ? row.instruments[0] : row.instruments)?.name || "Instrumento";
}
function bounds(row: InstrumentationRow): [number, number] | null {
  if (row.minimum_quantity !== null || row.maximum_quantity !== null) {
    return [row.minimum_quantity ?? 0, row.maximum_quantity ?? Infinity];
  }
  const text = row.quantity_text?.trim() || "";
  if (/^\d+$/.test(text)) return [Number(text), Number(text)];
  const range = text.match(/^(\d+)\s*[-–]\s*(\d+)$/);
  return range ? [Number(range[1]), Number(range[2])] : null;
}
function quantityCode(rows: InstrumentationRow[]) {
  if (!rows.length) return "0";
  const quantities = rows.map(bounds);
  if (quantities.some(value => !value)) return "?";
  const min = quantities.reduce((sum, value) => sum + value![0], 0);
  const max = quantities.reduce((sum, value) => sum + value![1], 0);
  const code = min === max ? String(min) : max === Infinity ? `${min}+` : `${min}–${max}`;
  return rows.some(row => row.optional || row.doubling || row.role) ? `${code}*` : code;
}
const stringNames = ["violino", "viola", "violoncelo", "contrabaixo", "cordas", "strings"];
function isStrings(row: InstrumentationRow) { return stringNames.includes(normalized(instrumentName(row))); }
function isTimpani(row: InstrumentationRow) { return ["timpanos", "timpano", "timpani"].includes(normalized(instrumentName(row))); }
function isPercussion(row: InstrumentationRow) { return ["percussao", "percussion"].includes(normalized(instrumentName(row))); }
const matching = (rows: InstrumentationRow[], name: string) => rows.filter(row => normalized(instrumentName(row)) === normalized(name));

const codeOrder = orchestralInstruments.map(instrument => normalized(instrument.name));
const stringOrder = ["cordas", "strings", "violino", "viola", "violoncelo", "contrabaixo"];
const timpaniNames = ["timpanos", "timpano", "timpani"];

/** Show instruments in the same sequence as the orchestral code, not insertion order. */
export function sortInstrumentationRows<T>(rows: readonly T[], getName: (row: T) => string): T[] {
  function position(name: string) {
    const value = normalized(name);
    const windIndex = codeOrder.indexOf(value);
    if (windIndex !== -1) return [windIndex, 0] as const;
    // Orchestral score order: winds, brass, timpani, percussion, harp/keyboards and others, strings last.
    if (timpaniNames.includes(value)) return [codeOrder.length, 0] as const;
    if (["percussao", "percussion"].includes(value)) return [codeOrder.length + 1, 0] as const;
    const stringIndex = stringOrder.indexOf(value);
    if (stringIndex !== -1) return [codeOrder.length + 3, stringIndex] as const;
    return [codeOrder.length + 2, 0] as const;
  }
  return [...rows].sort((a, b) => {
    const nameA = getName(a);
    const nameB = getName(b);
    const [groupA, indexA] = position(nameA);
    const [groupB, indexB] = position(nameB);
    return groupA - groupB || indexA - indexB || nameA.localeCompare(nameB, "pt-BR", { sensitivity: "base" });
  });
}

export function instrumentationCode(rows: InstrumentationRow[]) {
  if (!rows.length) return null;
  const quantities = orchestralInstruments.map(instrument => quantityCode(matching(rows, instrument.name)));
  const suffixes: string[] = [];
  // Formula abbreviations used by the platform: timp, perc and Cordas (never English "Tmp"/"Str").
  if (rows.some(isTimpani)) suffixes.push("timp");
  if (rows.some(isPercussion)) suffixes.push("perc");
  const extras = rows.filter(row => !isTimpani(row) && !isPercussion(row) && !isStrings(row) &&
    !orchestralInstruments.some(instrument => normalized(instrument.name) === normalized(instrumentName(row))));
  // Other instruments (harp, keyboards...) are never discarded and come before the strings, as in the score.
  for (const row of extras) suffixes.push(`${instrumentName(row)} (${quantityCode([row])})`);
  if (rows.some(isStrings)) suffixes.push("Cordas");
  return [quantities.slice(0, 4).join(" "), quantities.slice(4).join(" "), ...suffixes].join(" - ");
}

/** Instruments offered in the advanced search, each with an operator and a number. */
export const searchInstruments = [
  ...orchestralInstruments,
  { key: "timpanos", name: "Tímpanos", label: "Tímpanos" },
  { key: "percussao", name: "Percussão", label: "Percussão" },
] as const;

export const quantityOperators = [
  { value: "menor", label: "menor que" },
  { value: "igual", label: "igual a" },
  { value: "maior", label: "maior que" },
] as const;
export type QuantityOperator = (typeof quantityOperators)[number]["value"];
export type InstrumentCriterion = { instrument: string; operator: QuantityOperator; quantity: number };
export type InstrumentationCriteria = InstrumentCriterion[];

export function instrumentationCriteria(params: Record<string, string | undefined>): InstrumentationCriteria {
  const criteria: InstrumentationCriteria = [];
  for (const instrument of searchInstruments) {
    const raw = params[`qtd_${instrument.key}`]?.trim();
    if (!raw) continue;
    if (!/^\d+$/.test(raw) || Number(raw) > 1000) throw new Error("Informe quantidades inteiras de 0 a 1000 para os instrumentos.");
    const operator = quantityOperators.find(option => option.value === params[`op_${instrument.key}`])?.value ?? "igual";
    criteria.push({ instrument: instrument.name, operator, quantity: Number(raw) });
  }
  return criteria;
}
export function hasInstrumentationCriteria(criteria: InstrumentationCriteria) {
  return criteria.length > 0;
}

const groupNames = (name: string) => {
  const key = normalized(name);
  return timpaniNames.includes(key) ? timpaniNames : [key];
};

/**
 * Mirrors the database search. A work matches only when its registered quantity
 * certainly satisfies the condition: ranges must lie entirely inside it, and an
 * open-ended quantity ("1+") never satisfies "menor que" or "igual a".
 * An instrument absent from a work that has structured instrumentation counts as 0;
 * a work without structured instrumentation never matches.
 */
export function matchesInstrumentation(rows: InstrumentationRow[], criteria: InstrumentationCriteria) {
  if (!criteria.length) return true;
  if (!rows.length) return false;
  return criteria.every(({ instrument, operator, quantity }) => {
    const names = groupNames(instrument);
    const selected = rows.filter(row => names.includes(normalized(instrumentName(row))));
    const quantities = selected.map(bounds);
    if (quantities.some(value => !value)) return false;
    const min = quantities.reduce((sum, value) => sum + value![0], 0);
    const max = quantities.reduce((sum, value) => sum + value![1], 0);
    if (operator === "menor") return max < quantity;
    if (operator === "maior") return min > quantity;
    return min === quantity && max === quantity;
  });
}
