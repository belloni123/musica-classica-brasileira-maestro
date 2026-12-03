/**
 * Shows a duration stored in decimal minutes as minutes and seconds, rounding the seconds up to the
 * next multiple of ten (Thiago's rule, 03/12/2026): 8.18 → 8'20", 4.58 (4'35") → 4'40", 12.67 → 12'40", 8 → 8'.
 */
export function formatDuration(minutes: number | string | null | undefined) {
  if (minutes === null || minutes === undefined || minutes === "") return null;
  const value = Number(minutes);
  if (!Number.isFinite(value) || value < 0) return null;
  // Whole seconds first: 8.67 is 8'40" stored with two decimals, not 8'40.2".
  const seconds = Math.ceil(Math.round(value * 60) / 10) * 10;
  const whole = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `${whole}'${String(rest).padStart(2, "0")}"` : `${whole}'`;
}
