/**
 * Shows a duration stored in decimal minutes as minutes and seconds, rounding the seconds up to the
 * next multiple of ten (Thiago's rule, 03/12/2026): 8.18 → 8'20", 4.58 (4'35") → 4'40", 12.67 → 12'40", 8 → 8'00".
 */
export function formatDuration(minutes: number | string | null | undefined, { roundUp = true } = {}) {
  if (minutes === null || minutes === undefined || minutes === "") return null;
  const value = Number(minutes);
  if (!Number.isFinite(value) || value < 0) return null;
  // Whole seconds first: 8.67 is 8'40" stored with two decimals, not 8'40.2".
  const exact = Math.round(value * 60);
  const seconds = roundUp ? Math.ceil(exact / 10) * 10 : exact;
  const whole = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${whole}'${String(rest).padStart(2, "0")}"`;
}

/** Reads a duration typed as 8'20", 8'20, 8:20 or decimal minutes (8.5) and returns decimal minutes. */
export function parseDuration(value: string | null | undefined) {
  const text = (value ?? "").trim().replace(/[’′]/g, "'").replace(/[”″]|''/g, '"');
  if (!text) return null;
  const clock = text.match(/^(\d+)\s*['：:]\s*(\d{1,2})?\s*"?$/);
  if (clock) {
    const seconds = Number(clock[2] ?? 0);
    if (seconds >= 60) return Number.NaN;
    return Math.round((Number(clock[1]) + seconds / 60) * 100) / 100;
  }
  const decimal = Number(text.replace(",", "."));
  return /^\d+(?:[.,]\d+)?$/.test(text) ? decimal : Number.NaN;
}
