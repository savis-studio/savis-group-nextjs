import { vxArt } from "@/lib/thumbs";

const RULES: Array<[RegExp, string]> = [
  [/biometric/, "face"], [/pki|trust services|tsa/, "pki"], [/token|credential/, "wallet"], [/auth|access/, "key"], [/fraud/, "shield"],
  [/compliance|readiness/, "law"], [/identity|verification/, "id"], [/sign|agreement|contract/, "sign"], [/zero trust|network/, "shield"],
  [/quantum|crypto|pqc/, "chip"], [/soc|operations/, "shield"], [/data|ai|analytics/, "news"], [/payment|card|3d/, "card"],
  [/bank|open|api/, "api"], [/city|camera|transport/, "gov"], [/gov|public|citizen/, "gov"], [/asset|blockchain|token/, "wallet"],
];
export const groupIcon = (name: string) => RULES.find(([re]) => re.test(name.toLowerCase()))?.[1] ?? "bulb";

/** Round tile with the group's line icon. */
export function GroupIcon({ name }: { name: string }) {
  return <span className="sv-gi" aria-hidden="true" dangerouslySetInnerHTML={{ __html: vxArt(groupIcon(name), null, "92 26 136 148") }} />;
}
