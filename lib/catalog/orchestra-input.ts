// Lê a formação que a pessoa escreve em "Usar minha orquestra" e devolve a
// quantidade de cada instrumento da busca. Aceita a fórmula do site
// ("2 2 2 2 — 4 2 3 1 — timp — hp"), números colados ("2222 4231"),
// nomes por extenso ("2 flautas, 4 trompas") e siglas em português, inglês ou italiano.

export const orchestraInputKeys = [
  "flautas", "oboes", "clarinetes", "fagotes",
  "trompas", "trompetes", "trombones", "tubas",
  "timpanos", "percussao", "harpa",
] as const;
export type OrchestraInputKey = (typeof orchestraInputKeys)[number];

const sectionOrder: OrchestraInputKey[] = ["flautas", "oboes", "clarinetes", "fagotes", "trompas", "trompetes", "trombones", "tubas"];

const synonyms: Record<OrchestraInputKey, string[]> = {
  flautas: ["flauta", "flautas", "fl", "fls", "flt", "flute", "flutes", "flauto", "flauti",
    "picc", "pic", "piccolo", "piccolos", "flautim", "flautins", "afl"],
  oboes: ["oboe", "oboes", "ob", "obs", "oboi", "ci", "corne-ingles", "corne", "eh", "english-horn", "cor-anglais"],
  clarinetes: ["clarinete", "clarinetes", "clarineta", "clarinetas", "cl", "cls", "clar", "clarinet", "clarinets",
    "clarinetto", "clarinetti", "cl-bx", "clb", "clarone", "req", "requinta"],
  fagotes: ["fagote", "fagotes", "fg", "fgs", "fag", "bsn", "bsns", "bassoon", "bassoons", "fagotto", "fagotti",
    "cfg", "contrafagote", "contrafagotes", "cbsn"],
  trompas: ["trompa", "trompas", "tpa", "tpas", "trp", "hn", "hns", "horn", "horns", "corno", "corni", "cor", "cr"],
  trompetes: ["trompete", "trompetes", "tpt", "tpts", "trumpet", "trumpets", "tromba", "trombe", "cnt", "cornet", "cornets", "cornetim"],
  trombones: ["trombone", "trombones", "tbn", "tbns", "trb", "tromboni", "tbn-bx", "trombone-baixo"],
  tubas: ["tuba", "tubas", "tba", "tb", "oficleide", "cimbasso"],
  timpanos: ["timp", "timpano", "timpanos", "timpani", "tmp", "timpanista", "timpanistas", "kettledrums"],
  percussao: ["perc", "percussao", "percussoes", "percussionista", "percussionistas", "percussion", "percussionist", "percussionists"],
  harpa: ["harpa", "harpas", "hp", "hrp", "harp", "harps", "arpa", "arpe"],
};

// Palavras que não indicam instrumento e não devem gerar aviso.
const ignored = new Set([
  "e", "com", "de", "da", "do", "das", "dos", "mais", "and", "with", "plus", "a", "o", "os", "as", "um", "uma",
  "cordas", "corda", "str", "strings", "violinos", "violino", "violas", "viola", "violoncelos", "violoncelo",
  "contrabaixos", "contrabaixo", "vln", "vla", "vc", "cb", "orquestra", "minha", "nossa",
]);

const lookup = new Map<string, OrchestraInputKey>();
for (const key of orchestraInputKeys) for (const name of synonyms[key]) lookup.set(name, key);

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/(\d+)\s*[[(][^\])]*[\])]/g, "$1") // 3[1.2.picc] → 3 ; 2(clb) → 2
    .replace(/(\d+)\s*\+\s*\d+\s*(?=\s|$|[—–;,])/g, "$1") // 1+1 em posição de naipe → 1
    .replace(/\b(cl|tbn|corne|english|cor|trombone)\s+(bx|baixo|ingles|horn|anglais)\b/g, "$1-$2")
    .replace(/\*/g, "")
    // Separadores colados: "3222-4231-timp+1-str", "2.2.2.2", "4231+timp", "timp+perc", "a|b".
    .replace(/(\d)\s*-\s*(?=\S)/g, "$1 ; ")
    .replace(/(\S)\s*-\s*(?=\d)/g, "$1 ; ")
    .replace(/(\d)\.(?=\d)/g, "$1 ")
    .replace(/\+(?=[a-z])/g, " ; ")
    .replace(/\|/g, " ; ")
    .replace(/[—–]/g, " ; ")
    .replace(/\s-\s/g, " ; ")
    .replace(/:/g, " ")
    .replace(/[,;/]/g, " ; ");
}

function instrumentOf(token: string): OrchestraInputKey | null {
  return lookup.get(token) ?? lookup.get(token.replace(/s$/, "")) ?? null;
}

export type OrchestraInputResult = {
  values: Partial<Record<OrchestraInputKey, number>>;
  unknown: string[];
};

export function parseOrchestraInput(text: string): OrchestraInputResult {
  const values: Partial<Record<OrchestraInputKey, number>> = {};
  const unknown: string[] = [];
  const add = (key: OrchestraInputKey, quantity: number) => {
    values[key] = (values[key] ?? 0) + quantity;
  };
  const raw = normalize(text).split(/\s+/).filter(Boolean);

  // Separa números grudados em nomes: "2hp" → "2", "hp"; "timp+2" fica junto.
  const tokens: string[] = [];
  for (const rawToken of raw) {
    // "timp-hp-str": nomes ligados por hífen que não formam uma sigla conhecida ("cl-bx").
    const parts = rawToken.includes("-") && !instrumentOf(rawToken) && !ignored.has(rawToken) ? rawToken.split("-").filter(Boolean) : [rawToken];
    for (const token of parts) {
    const glued = token.match(/^(\d+)([a-z][a-z-]*)$/);
    if (glued) tokens.push(glued[1], glued[2]);
    else tokens.push(token.replace(/\.$/, ""));
    }
  }

  // "fl 2, ob 2": quando o texto começa por nome seguido de número, o número vem depois do nome.
  const meaningful = tokens.filter((token) => token !== ";" && !ignored.has(token));
  const nameFirst = meaningful.length > 1 && instrumentOf(meaningful[0]) !== null && /^\d+$/.test(meaningful[1]);

  const sequence: number[] = [];
  let namedSeen = false;
  let pending: number | null = null;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === ";" || token === "") {
      if (pending !== null && !namedSeen) sequence.push(pending);
      pending = null;
      continue;
    }
    const next = tokens[index + 1];

    if (/^\d+$/.test(token)) {
      if (!namedSeen && (token.length === 4 || token.length === 8)) {
        sequence.push(...token.split("").map(Number));
        continue;
      }
      // Dentro da sequência inicial ("2 2 2 2 4 2 3 1 timp"), o número continua sendo de naipe.
      if (!namedSeen && sequence.length > 0 && sequence.length < sectionOrder.length) {
        sequence.push(Number(token));
        continue;
      }
      const nextIsName = !nameFirst && next !== undefined && (instrumentOf(next) !== null || /^timp\+\d+$/.test(next) || ignored.has(next));
      if (nextIsName) {
        pending = Number(token);
      } else if (!namedSeen) {
        sequence.push(Number(token));
      } else {
        unknown.push(token);
      }
      continue;
    }

    const timpPlus = token.match(/^(?:timp|tmp|timpani|timpanos)\+(\d+)$/);
    if (timpPlus) {
      namedSeen = true;
      add("timpanos", pending ?? 1);
      add("percussao", Number(timpPlus[1]));
      pending = null;
      continue;
    }

    const key = instrumentOf(token);
    if (key) {
      namedSeen = true;
      let quantity = pending;
      // "fl 2": número logo depois do nome, quando o seguinte não é outro nome.
      if (quantity === null && next !== undefined && /^\d+$/.test(next) &&
        (nameFirst || tokens[index + 2] === undefined || instrumentOf(tokens[index + 2]) === null)) {
        quantity = Number(next);
        index += 1;
      }
      add(key, quantity ?? 1);
      pending = null;
      continue;
    }

    if (ignored.has(token)) {
      pending = null;
      continue;
    }
    if (/[a-z]/.test(token)) unknown.push(token);
    pending = null;
  }
  if (pending !== null && !namedSeen) sequence.push(pending);

  // A sequência inicial segue a ordem da partitura: madeiras e depois metais.
  sequence.slice(0, sectionOrder.length).forEach((quantity, position) => {
    const key = sectionOrder[position];
    if (values[key] === undefined) values[key] = quantity;
  });
  if (sequence.length > sectionOrder.length) unknown.push(sequence.slice(sectionOrder.length).join(" "));

  return { values, unknown };
}
