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

const LABEL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "8 December 2026" for "2026-12-08". Built from the same ISO day the cards, RSS and JSON-LD use, so they always agree. */
export function dayLabel(isoDay: string): string {
  const [y, m, d] = isoDay.slice(0, 10).split("-").map(Number);
  return `${d} ${LABEL_MONTHS[m - 1]} ${y}`;
}

/** Vietnam has one offset all year (UTC+7, no daylight saving). */
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Today's date in Vietnam, stored at 12:00 UTC as the admin date picker does. The site reads the UTC day, so an article
 * published at 06:30 in Hanoi on 8 December shows 8 December (the plain timestamp would be 7 December, 23:30 UTC).
 */
export function vietnamToday(now: Date = new Date()): string {
  return `${new Date(now.getTime() + VIETNAM_OFFSET_MS).toISOString().slice(0, 10)}T12:00:00.000Z`;
}
