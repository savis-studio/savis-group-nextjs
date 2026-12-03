import type { ProductNarrative } from "@/lib/content";

/** Tables of products whose narrative lives in the mockup's script rather than its data. */
export const PRODUCT_TABLES: Record<string, ProductNarrative["tables"]> = {
  trustpass: [
    {
      title: "TrustPass at a glance",
      columns: ["Product", "Code", "Connection · verification", "Best for"],
      rows: [
        ["TrustPass Key Bio", "TP-KB1", "USB-C · fingerprint", "Enterprises, VIP customers, e-banking"],
        ["TrustPass Key NFC", "TP-KN1", "USB-C + NFC · PIN", "Apps and web on any phone"],
        ["TrustPass Key Pro", "TP-KP1", "USB-C + NFC + BLE · PIN", "Staff and system administrators"],
        ["TrustPass Key Dual (New)", "TP-KD1", "USB-A + USB-C + NFC · PIN · CTAP 2.3", "Shared USB-A PCs and phones"],
        ["TrustPass Card", "TP-C1", "NFC · PIN", "FIDO2 card tapped on a phone or kiosk"],
        ["TrustPass Card Bio", "TP-CB1", "NFC · on-card fingerprint", "VIP customers, high-value transactions"],
        ["TrustPass Card Bio Dual (New)", "TP-CB2", "Contact + NFC · fingerprint · CTAP 2.3", "VIP; counters and kiosks with card readers"],
        ["TrustPass Sign Card", "TP-DS1", "Display + keypad · OCRA", "Transaction signing without a phone"],
        ["TrustPass OTP / View Card", "TP-DO1 · TP-DV1", "Display · TOTP SHA-256, 60 s", "Migrating from legacy OTP tokens"],
      ],
    },
    { note: "Specifications may change between production batches." },
  ],
};
