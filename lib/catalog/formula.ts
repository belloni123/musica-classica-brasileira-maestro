/**
 * Reads an instrumentation formula in the platform's Daniels-style notation (docs/abreviaturas-abm.md)
 * and lists the instruments it describes, e.g. "3[1.picc.picc] 2 2 2 — 4 4[1.2.cnt.cnt] 3 1 — timp+3 — hp — cordas".
 * Returns null when the formula cannot be read, so callers can fall back.
 */
import { portugueseInstrumentationText } from "@/lib/catalog/options";

export type FormulaInstrument = { name: string; quantity: number | null; detail?: string };

// Instrument names follow the ABM table (docs/abreviaturas-abm.md).
const sectionNames = ["Flauta", "Oboé", "Clarineta", "Fagote", "Trompa", "Trompete", "Trombone", "Tuba"];

const auxiliaryNames: Record<string, string> = {
  picc: "Piccolo", afl: "Flauta em Sol", ci: "Corne-inglês", req: "Requinta", "cl-bx": "Clarineta baixo",
  cfg: "Contrafagote", "sax-alto": "Saxofone alto", "sax-ten": "Saxofone tenor", "sax-btn": "Saxofone barítono",
  cnt: "Cornet", "tbn-bx": "Trombone-baixo", "tb-cbx": "Tuba contrabaixo",
};

const otherNames: Record<string, string> = {
  timp: "Tímpanos", hp: "Harpa", cel: "Celesta", org: "Órgão", harm: "Harmônio", pno: "Piano", cordas: "Cordas",
};

const ordinal = (value: string) => `${value}ª`;
const capitalize = (value: string) => value.charAt(0).toLocaleUpperCase("pt-BR") + value.slice(1);

function section(token: string, name: string): FormulaInstrument[] | null {
  const plain = token.match(/^(\d+)(\*?)$/);
  if (plain) {
    const quantity = Number(plain[1]);
    if (!quantity) return [];
    return [{ name, quantity, ...(plain[2] ? { detail: "ver observações" } : {}) }];
  }
  // Old notation still used by works awaiting review: "2(cl-bx)" or "1+1(tbn-bx)".
  const old = token.match(/^(\d+)(?:\+(\d+))?\(([\p{L}-]+)\)$/u);
  if (old && auxiliaryNames[old[3]]) {
    const extra = old[2] ? Number(old[2]) : 0;
    const rows: FormulaInstrument[] = [{ name, quantity: Number(old[1]), ...(extra ? {} : { detail: `inclui ${auxiliaryNames[old[3]].toLocaleLowerCase("pt-BR")}` }) }];
    if (extra) rows.push({ name: auxiliaryNames[old[3]], quantity: extra });
    return rows;
  }
  const split = token.match(/^(\d+)\[([^\]]+)\](\*?)$/);
  if (!split) return null;
  const players = split[2].split(".");
  if (players.length !== Number(split[1])) return null;
  let main = 0;
  const doublings: string[] = [];
  const auxiliary = new Map<string, number>();
  for (const player of players) {
    const doubled = player.match(/^(\d+)\/([\p{L}-]+)$/u);
    if (/^\d+$/.test(player)) main += 1;
    else if (doubled && auxiliaryNames[doubled[2]]) {
      main += 1;
      doublings.push(`a ${ordinal(doubled[1])} toca também ${auxiliaryNames[doubled[2]].toLocaleLowerCase("pt-BR")}`);
    } else if (auxiliaryNames[player]) auxiliary.set(player, (auxiliary.get(player) ?? 0) + 1);
    else return null;
  }
  const rows: FormulaInstrument[] = [];
  if (main) rows.push({ name, quantity: main, ...(doublings.length ? { detail: doublings.join("; ") } : {}) });
  for (const [abbreviation, quantity] of auxiliary) rows.push({ name: auxiliaryNames[abbreviation], quantity });
  return rows;
}

export function formulaInstruments(formula: string | null | undefined): FormulaInstrument[] | null {
  const lines = portugueseInstrumentationText(formula ?? "").split("\n").map(line => line.trim()).filter(Boolean);
  const mainIndex = lines.findIndex(line => line.includes(" — ") || /^cordas$/.test(line));
  if (mainIndex === -1) return null;
  const rows: FormulaInstrument[] = lines.slice(0, mainIndex).map(line => ({ name: capitalize(line), quantity: null }));
  // Lines below the formula: "perc: …" names the percussion; "fanfarra: …" (or "banda interna: …")
  // lists an off-stage group, e.g. "fanfarra: 2 clarins em Fá, 2 clarins em Mi♭".
  const below = lines.slice(mainIndex + 1);
  const percussionLine = below.find(line => line.startsWith("perc:"));
  const percussion = percussionLine?.slice("perc:".length).trim();
  const offstage = below.map(line => line.match(/^(fanfarra|banda interna):\s*(.+)$/)).filter(match => match !== null);
  if (below.length !== (percussionLine ? 1 : 0) + offstage.length) return null;

  const groups = lines[mainIndex].split(" — ").map(group => group.trim());
  let rest = groups;
  if (groups.length >= 2 && /^\S+ \S+ \S+ \S+$/.test(groups[0]) && /^\S+ \S+ \S+ \S+$/.test(groups[1])) {
    const tokens = [...groups[0].split(" "), ...groups[1].split(" ")];
    for (const [index, token] of tokens.entries()) {
      const parsed = section(token, sectionNames[index]);
      if (!parsed) return null;
      rows.push(...parsed);
    }
    rest = groups.slice(2);
  }
  for (const item of rest) {
    const timpani = item.match(/^timp(?:\+(\d+|perc))?$/);
    if (timpani) {
      rows.push({ name: "Tímpanos", quantity: 1 });
      if (timpani[1]) rows.push({ name: "Percussão", quantity: timpani[1] === "perc" ? null : Number(timpani[1]), ...(percussion ? { detail: percussion } : {}) });
      continue;
    }
    const other = item.match(/^(\d*)([\p{L}-]+)$/u);
    if (!other || !otherNames[other[2]]) return null;
    rows.push({ name: otherNames[other[2]], quantity: other[2] === "cordas" ? null : Number(other[1] || 1) });
  }
  // A "perc:" line without timp+N still names the instruments; the number of players stays open.
  if (percussion && !rows.some(row => row.name === "Percussão")) {
    const timpaniIndex = rows.findIndex(row => row.name === "Tímpanos");
    rows.splice(timpaniIndex === -1 ? rows.length : timpaniIndex + 1, 0, { name: "Percussão", quantity: null, detail: percussion });
  }
<<<<<<< HEAD
  for (const [, name, detail] of offstage) rows.push({ name: capitalize(name), quantity: null, detail });
=======
>>>>>>> origin/main
  return scoreOrder(rows);
}

// Auxiliary instruments stay with their section, in score order: the bass trombone comes
// after the trombones and before the tuba, even when an old formula wrote it next to the tuba.
const sectionOf: Record<string, number> = {
  Flauta: 0, Piccolo: 0, "Flauta em Sol": 0, Oboé: 1, "Corne-inglês": 1,
  Clarineta: 2, Requinta: 2, "Clarineta baixo": 2, "Saxofone alto": 2, "Saxofone tenor": 2, "Saxofone barítono": 2,
  Fagote: 3, Contrafagote: 3, Trompa: 4, Trompete: 5, Cornet: 5, Trombone: 6, "Trombone-baixo": 6, Tuba: 7, "Tuba contrabaixo": 7,
};

function scoreOrder(rows: FormulaInstrument[]) {
  const winds = rows.filter(row => row.name in sectionOf);
  if (winds.length < 2) return rows;
  const sorted = winds.map((row, index) => ({ row, index })).sort((a, b) => sectionOf[a.row.name] - sectionOf[b.row.name] || a.index - b.index).map(item => item.row);
  let next = 0;
  return rows.map(row => (row.name in sectionOf ? sorted[next++] : row));
}
