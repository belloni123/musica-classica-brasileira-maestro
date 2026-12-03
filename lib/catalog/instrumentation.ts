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

/** Instruments offered in the advanced search (one quantity field each). Strings are never a filter. */
export const searchInstruments = [
  ...orchestralInstruments,
  { key: "timpanos", name: "Tímpanos", label: "Tímpanos" },
  { key: "percussao", name: "Percussão", label: "Percussão" },
  { key: "harpa", name: "Harpa", label: "Harpa" },
] as const;
export type SearchInstrumentKey = (typeof searchInstruments)[number]["key"];

/** Names shown in the search form (ABM). */
export const searchInstrumentLabels: Record<SearchInstrumentKey, { label: string; one: string; many: string }> = {
  flautas: { label: "Flautas", one: "flauta", many: "flautas" },
  oboes: { label: "Oboés", one: "oboé", many: "oboés" },
  clarinetes: { label: "Clarinetas", one: "clarineta", many: "clarinetas" },
  fagotes: { label: "Fagotes", one: "fagote", many: "fagotes" },
  trompas: { label: "Trompas", one: "trompa", many: "trompas" },
  trompetes: { label: "Trompetes", one: "trompete", many: "trompetes" },
  trombones: { label: "Trombones", one: "trombone", many: "trombones" },
  tubas: { label: "Tubas", one: "tuba", many: "tubas" },
  timpanos: { label: "Tímpanos (timpanistas)", one: "timpanista", many: "timpanistas" },
  percussao: { label: "Percussão (músicos)", one: "percussionista", many: "percussionistas" },
  harpa: { label: "Harpas", one: "harpa", many: "harpas" },
};

export const searchInstrumentGroups: { label: string; keys: SearchInstrumentKey[] }[] = [
  { label: "Madeiras", keys: ["flautas", "oboes", "clarinetes", "fagotes"] },
  { label: "Metais", keys: ["trompas", "trompetes", "trombones", "tubas"] },
  { label: "Percussão e harpa", keys: ["timpanos", "percussao", "harpa"] },
];

export const quantityModes = [
  { value: "exato", label: "exatamente estes números", short: "exatamente" },
  { value: "maximo", label: "no máximo estes números", short: "no máximo" },
  { value: "minimo", label: "pelo menos estes números", short: "pelo menos" },
] as const;
export type QuantityMode = (typeof quantityModes)[number]["value"];
export function quantityMode(value: string | undefined): QuantityMode {
  return quantityModes.find(mode => mode.value === value)?.value ?? "exato";
}

/** Operators of the database search (kept for links saved before the new form). */
export const quantityOperators = [
  { value: "menor", label: "menor que" },
  { value: "igual", label: "igual a" },
  { value: "maior", label: "maior que" },
] as const;
export type QuantityOperator = (typeof quantityOperators)[number]["value"];
export type InstrumentCriterion = { instrument: string; operator: QuantityOperator; quantity: number };
export type InstrumentationCriteria = InstrumentCriterion[];

const MAX_QUANTITY = 1000;
const fieldError = "Nos instrumentos, use um número (2), uma faixa (2-4) ou um mínimo (2+), de 0 a 1000.";

/**
 * Reads one quantity field. "2" follows the chosen mode; "2-4" and "2+" are explicit
 * and ignore the mode. Returns null when the field is empty (any quantity).
 */
export function quantityBounds(raw: string | undefined, mode: QuantityMode): [number, number] | null {
  const text = raw?.trim() ?? "";
  if (!text) return null;
  let bounds: [number, number];
  const single = text.match(/^(\d{1,4})$/);
  const range = text.match(/^(\d{1,4})\s*(?:-|–|a|até)\s*(\d{1,4})$/i);
  const atLeast = text.match(/^(\d{1,4})\s*\+$/);
  if (single) {
    const n = Number(single[1]);
    bounds = mode === "maximo" ? [0, n] : mode === "minimo" ? [n, Infinity] : [n, n];
  } else if (range) {
    const a = Number(range[1]);
    const b = Number(range[2]);
    bounds = [Math.min(a, b), Math.max(a, b)];
  } else if (atLeast) {
    bounds = [Number(atLeast[1]), Infinity];
  } else {
    throw new Error(fieldError);
  }
  if (bounds[0] > MAX_QUANTITY || (bounds[1] !== Infinity && bounds[1] > MAX_QUANTITY)) throw new Error(fieldError);
  return bounds;
}

function boundsCriteria(name: string, [low, high]: [number, number]): InstrumentationCriteria {
  if (low === high) return [{ instrument: name, operator: "igual", quantity: low }];
  const criteria: InstrumentationCriteria = [];
  if (low > 0) criteria.push({ instrument: name, operator: "maior", quantity: low - 1 });
  if (high !== Infinity) criteria.push({ instrument: name, operator: "menor", quantity: high + 1 });
  return criteria;
}

export function instrumentationCriteria(params: Record<string, string | undefined>): InstrumentationCriteria {
  const criteria: InstrumentationCriteria = [];
  const mode = quantityMode(params.modo);
  for (const instrument of searchInstruments) {
    const raw = params[`qtd_${instrument.key}`]?.trim();
    if (!raw) continue;
    // Links saved with the old form carry one operator per instrument.
    const legacy = params[`op_${instrument.key}`];
    if ((legacy === "menor" || legacy === "maior") && /^\d+$/.test(raw)) {
      if (Number(raw) > MAX_QUANTITY) throw new Error(fieldError);
      criteria.push({ instrument: instrument.name, operator: legacy, quantity: Number(raw) });
      continue;
    }
    const bounds = quantityBounds(raw, mode);
    if (bounds) criteria.push(...boundsCriteria(instrument.name, bounds));
  }
  return criteria;
}

/** Short text for the filter tags above the results, e.g. "Flautas: no máximo 2". */
export function describeQuantity(key: SearchInstrumentKey, raw: string, mode: QuantityMode) {
  const names = searchInstrumentLabels[key];
  const bounds = quantityBounds(raw, mode);
  if (!bounds) return null;
  const [low, high] = bounds;
  const noun = (n: number) => (n === 1 ? names.one : names.many);
  if (low === high) return low === 0 ? `sem ${names.many}` : `${low} ${noun(low)}`;
  if (high === Infinity) return `${low} ou mais ${names.many}`;
  if (low === 0) return high === 0 ? `sem ${names.many}` : `até ${high} ${noun(high)}`;
  return `de ${low} a ${high} ${names.many}`;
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
