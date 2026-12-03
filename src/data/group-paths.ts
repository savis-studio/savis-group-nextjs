// Pillar id (short, as in the URL) of each product group. scripts/check-seo.ts asserts this matches the group data.
export const GROUP_PILLAR: Record<string, string> = {
  "digital-identity": "identity", biometrics: "identity", "authentication-access": "identity", "secure-credentials": "identity",
  "pki-infrastructure": "identity", "trust-services": "identity", "trust-readiness": "identity", "fraud-app-protection": "identity",
  "security-operations": "cyber", "key-management": "cyber", "zero-trust": "cyber", "quantum-safe": "cyber", "data-security": "cyber",
  "digital-government": "gov", "citizen-services": "gov", "smart-city": "gov", iot: "gov",
  "open-finance": "finance", "payment-security": "finance", "digital-banking": "finance", "digital-agreements": "finance", "digital-assets": "finance",
  "data-analytics": "ai", "records-archiving": "ai", "intelligent-documents": "ai", "media-platforms": "ai", "healthcare-cloud": "ai",
};

/** Page of a product group: /solutions/<pillar>/<group>. Falls back to the solutions catalogue for an unknown slug. */
export const groupPath = (slug: string): string => (GROUP_PILLAR[slug] ? `/solutions/${GROUP_PILLAR[slug]}/${slug}` : "/solutions");
