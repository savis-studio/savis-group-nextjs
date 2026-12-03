import type { Arch, IconLabel, UseCase } from "./content";

const icon = (n: string) =>
  /bank|core/i.test(n) ? "bank" : /gov|register|national|ministry|citizen/i.test(n) ? "gov" : /app|mobile|wallet|phone/i.test(n) ? "phone"
  : /web|portal|browser/i.test(n) ? "web" : /kiosk|counter|teller|branch/i.test(n) ? "kiosk" : /hsm|key|qscd|pki|sign|cert/i.test(n) ? "key"
  : /db|data|archive|store|log/i.test(n) ? "db" : /api|gateway/i.test(n) ? "api" : /card|pos|payment|3ds|switch|napas/i.test(n) ? "card" : "server";

/** The logical layers of a use case as the users, channels, product, core and systems of the architecture diagram. */
export function logicalToArch(u: Pick<UseCase, "logical" | "system">): Arch | null {
  const L = u.logical ?? [];
  const pick = (i: number) => L[i]?.[1] ?? [];
  const usersRow = u.system?.[0]?.[1] ?? ["Users"];
  const lim = <T,>(a: T[], n: number) => a.slice(0, n);
  const users: IconLabel[] = lim(usersRow, 3).map((n) => [n, /staff|agent|officer|operator|admin/i.test(n) ? "user" : "users"]);
  const ch: IconLabel[] = lim(pick(0), 3).map((n) => [n, icon(n)]);
  const core: IconLabel[] = lim(pick(3), 2).map((n) => [n, icon(n)]);
  const ent: IconLabel[] = lim(pick(4), 3).map((n) => [n, icon(n)]);
  if (!ch.length || !core.length || !ent.length) return null;
  return {
    users, ch, core, ent,
    mods: lim([...pick(2), ...pick(1)], 5),
    tag: pick(1)[0] || "SAVIS services",
    steps: [
      `${lim(usersRow, 2).join(" and ")} start in ${lim(pick(0), 2).join(" or ").toLowerCase()}.`,
      `Requests pass through ${lim(pick(1), 2).join(" and ")} to the SAVIS services.`,
      `${lim(pick(3), 2).join(" and ")} protect keys and evidence.`,
      `Results reach ${lim(pick(4), 2).join(" and ")}.`,
    ],
  };
}
