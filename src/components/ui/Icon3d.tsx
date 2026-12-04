/** 3D themed icon of the mockup's feature and spec cards: the icon and the colour come from the words of the card. Generated from the mockup (P and R of its icon layer). */
const PATHS: Record<string, string> = {
  "face": "<circle cx=\"12\" cy=\"10\" r=\"4\"/><path d=\"M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6\"/><path d=\"M3 7V4h3M21 7V4h-3\"/>",
  "finger": "<path d=\"M12 4a7 7 0 0 0-7 7v3\"/><path d=\"M19 11a7 7 0 0 0-3-5.7\"/><path d=\"M9 21c1-2 1.5-4.5 1.5-8a1.5 1.5 0 0 1 3 0c0 4-.6 6.5-1.7 9\"/><path d=\"M15.5 20c.7-2 1-4.3 1-7\"/>",
  "doc": "<path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M14 3v4h4M9 12h6M9 16h6\"/>",
  "pen": "<path d=\"M4 20l4-1 11-11-3-3L5 16z\"/><path d=\"M14 6l3 3M4 20h8\"/>",
  "key": "<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l9-9M17 6l2 2M15 8l2 2\"/>",
  "lock": "<rect x=\"5\" y=\"10\" width=\"14\" height=\"11\" rx=\"2\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3\"/><circle cx=\"12\" cy=\"15.5\" r=\"1.4\"/>",
  "shield": "<path d=\"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z\"/><path d=\"M8.5 12l2.5 2.5 4.5-5\"/>",
  "api": "<path d=\"M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14\"/>",
  "cloud": "<path d=\"M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9z\"/>",
  "server": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"7\" rx=\"2\"/><rect x=\"4\" y=\"13\" width=\"16\" height=\"7\" rx=\"2\"/><path d=\"M8 7.5h.01M8 16.5h.01\"/>",
  "chart": "<path d=\"M4 20V4M4 20h16\"/><path d=\"M8 16v-4M12 16V8M16 16v-6\"/>",
  "chip": "<rect x=\"7\" y=\"7\" width=\"10\" height=\"10\" rx=\"2\"/><path d=\"M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4\"/>",
  "globe": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18\"/>",
  "users": "<circle cx=\"9\" cy=\"9\" r=\"3.5\"/><path d=\"M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5\"/><circle cx=\"17\" cy=\"8\" r=\"2.5\"/><path d=\"M17 13c2.5 0 4 1.5 4.6 4\"/>",
  "bolt": "<path d=\"M13 2L4 14h7l-1 8 9-12h-7z\"/>",
  "check": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12.5l2.7 2.7L16 10\"/>",
  "phone": "<rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2.5\"/><path d=\"M11 18h2\"/>",
  "card": "<rect x=\"3\" y=\"6\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M3 10h18M7 15h4\"/>",
  "eye": "<path d=\"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
  "gear": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1\"/>",
  "bell": "<path d=\"M6 16V11a6 6 0 0 1 12 0v5l2 2H4z\"/><path d=\"M10 21h4\"/>",
  "target": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\"/>",
  "heart": "<path d=\"M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z\"/>",
  "link": "<path d=\"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 6.8\"/><path d=\"M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5\"/>",
  "search": "<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"M16 16l5 5\"/>",
  "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3.5 2\"/>",
  "box": "<path d=\"M12 2.5l8.5 4.5v10L12 21.5 3.5 17V7z\"/><path d=\"M3.5 7L12 11.5 20.5 7M12 11.5v10\"/>"
};

const RULES: Array<[RegExp, string, string]> = [
  [/^\s*mission/i, "target", "blue"],
  [/^\s*vision/i, "eye", "violet"],
  [/^\s*values?/i, "heart", "coral"],
  [/^\s*signature/i, "globe", "cyan"],
  [/language|vietnamese|english|multi-?lingual/i, "globe", "cyan"],
  [/validat|rules|review/i, "check", "amber"],
  [/face|liveness|selfie|deepfake|portrait/i, "face", "violet"],
  [/finger|palm|biometric|iris|abis|matcher/i, "finger", "violet"],
  [/sign|seal|signature|e-?contract|approv/i, "pen", "blue"],
  [/timestamp|time|ltv|schedule|real-?time/i, "clock", "cyan"],
  [/hsm|key|kms|crypto(?!-ag)|encrypt|pqc|post-quantum|quantum|ml-kem|ml-dsa/i, "key", "magenta"],
  [/certif|compliance|standard|iso|etsi|eidas|webtrust|pci|nist|audit|regulat|consent|privacy|gdpr|pdpd/i, "check", "amber"],
  [/fraud|risk|threat|attack|soc|detect|alert|siem|anomal|rasp|shield|protect|security|zero trust/i, "shield", "coral"],
  [/api|sdk|integrat|connector|rest|open banking|fapi|developer/i, "api", "teal"],
  [/cloud|saas|as a service|deploy|on-?prem|hosting|container|kubernetes/i, "cloud", "cyan"],
  [/server|appliance|infrastructure|datacent|availability|cluster|scale/i, "server", "indigo"],
  [/analytic|report|dashboard|kpi|bi\b|insight|data lake|metrics/i, "chart", "emerald"],
  [/ai\b|ocr|extraction|machine|model|vision|nlp|automation/i, "chip", "violet"],
  [/mobile|app|wallet|phone|ios|android/i, "phone", "blue"],
  [/card|payment|token|3-?d secure|transaction|pos/i, "card", "teal"],
  [/document|form|record|archive|paper|ocr|workflow|bpm/i, "doc", "indigo"],
  [/user|citizen|customer|staff|operator|people|partner|tpp/i, "users", "coral"],
  [/network|global|cross-border|interoper|federat|roaming/i, "globe", "cyan"],
  [/verif|match|check|validate|kyc|onboard|identity|id\b|ekyc/i, "search", "blue"],
  [/monitor|camera|video|watch|surveil/i, "eye", "emerald"],
  [/manage|config|policy|admin|lifecycle|orchestr/i, "gear", "indigo"],
  [/notif|push|otp|sms/i, "bell", "amber"],
  [/fast|speed|performance|latency|instant/i, "bolt", "amber"],
  [/link|connect|bridge|gateway/i, "link", "teal"],
  [/mission|goal|target/i, "target", "blue"],
  [/vision/i, "eye", "violet"],
  [/value|culture|care/i, "heart", "coral"],
];
const PALS = ["blue", "teal", "violet", "coral", "indigo", "amber", "cyan", "emerald", "magenta"];
const FALLBACK = ["box", "gear", "link", "bolt"];

export function pick3d(text: string, index: number): { icon: string; pal: string } {
  const hit = RULES.find((r) => r[0].test(text));
  return hit && hit[1] ? { icon: hit[1], pal: hit[2] } : { icon: FALLBACK[index % 4], pal: PALS[index % PALS.length] };
}

/** `text` is what the mockup reads: the label, a space, then the first words of the card. `index` counts the icons already drawn on the page. */
export function Icon3d({ text, index }: { text: string; index: number }) {
  const { icon, pal } = pick3d(text, index);
  return (
    <span className={`i3d ${pal}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: PATHS[icon] }} />
    </span>
  );
}
