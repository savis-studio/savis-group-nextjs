const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/**
 * The date a "Date label" stands for, as an ISO timestamp, or null when it does not give one:
 * "6 November 2026" is that day, "November 2026" and "Nov 2026" the first of the month, "2026" the first of January.
 */
export function dateFromLabel(label: unknown): string | null {
  const text = typeof label === "string" ? label.trim().toLowerCase().replace(/,/g, "") : "";
  const month = (name: string) => MONTHS.findIndex((m) => m === name || (name.length >= 3 && m.startsWith(name.slice(0, 3)) && name.length <= 4));
  const iso = (y: number, m: number, d: number) => {
    const date = new Date(Date.UTC(y, m, d));
    // A day that does not exist (31 February) is no date.
    return date.getUTCMonth() === m && date.getUTCDate() === d ? date.toISOString() : null;
  };
  let hit: RegExpExecArray | null;
  if ((hit = /^(\d{4})$/.exec(text))) return iso(+hit[1], 0, 1);
  if ((hit = /^([a-z]+)\.? (\d{4})$/.exec(text)) && month(hit[1]) >= 0) return iso(+hit[2], month(hit[1]), 1);
  if ((hit = /^(\d{1,2}) ([a-z]+)\.? (\d{4})$/.exec(text)) && month(hit[2]) >= 0) return iso(+hit[3], month(hit[2]), +hit[1]);
  return null;
}
