// Ready-made solution packages by industry, as in the mockup: [name, who, what, product slugs, industry clusters].
export const PACK_INDUSTRIES: Array<[key: string, label: string, industries: string[]]> = [
  ["gov", "Government & Public Sector", ["government"]],
  ["health", "Healthcare", ["healthcare"]],
  ["fsi", "Banking & FSI", ["bfsi", "payments", "trust-providers"]],
  ["mob", "Telco, Mobility, Transport & Automotive", ["telco", "transport", "automotive"]],
];

export const PACKS: Array<[name: string, who: string, what: string, products: string[], clusters: string[]]> = [
  ["Digital-First Credentials", "Identity agencies and card issuers", "Credential Management System with IDMS and ABIS integration, wallet issuance, card personalization and custody", ["credential-management", "savis-idms", "savis-abis", "digital-id-wallet"], ["gov", "health", "mob"]],
  ["Digital Gov ID", "Government agencies and public services", "National eID, FIDO2 passwordless sign-in, PKI tokens and TrustPass authenticators", ["national-eid-trust", "passwordless", "trustpass"], ["gov", "health"]],
  ["Trust Services (QTSP)", "Digital signature providers and QTSPs", "PKI and HSM signing, network HSM, remote QSCD, QTSP consulting", ["remote-signing", "sam-appliance", "trustsign-mobile"], ["gov", "fsi", "health"]],
  ["Connected Health Trust", "Hospitals, insurers and health authorities", "Health data exchange, patient consent, identity checks and signed medical records", ["dx-open-healthcare", "consent-management", "id-verification", "remote-signing"], ["health"]],
  ["SmartOTP Compliance", "Banks that must meet SBV Circulars 50/77 quickly", "2 appliances, PQC HSM, Platform Core, SmartOTP, transaction signing, Device Intelligence", ["sam-auth-server", "smartotp-plus", "device-intelligence"], ["fsi"]],
  ["Passkey Banking", "Banks moving to passwordless", "2 FIDO2 appliances, HSM, FIDO2 Server, Identity Server, Device Intelligence, TrustSign Mobile", ["passwordless", "trustsign-mobile", "trustpass"], ["fsi"]],
  ["Fraud-Ready", "Banks and wallets with high fraud risk", "Transaction signing, FIDO2, Device Intelligence, Risk Engine, TrustShield, TrustSign Mobile", ["fraud-prevention", "trustshield", "device-intelligence"], ["fsi", "mob"]],
  ["Telco Identity & SIM Security", "Mobile operators and mobile money", "Remote subscriber onboarding with ID checks, anti SIM-swap OTP and device risk", ["trustonboard", "smartotp-plus", "device-intelligence"], ["mob", "fsi"]],
  ["Connected Vehicle & Device Security", "Automakers, fleets and transport operators", "Digital car keys, device identity and signed firmware, monitored by an AI SOC", ["digital-car-key", "iot-device-security", "savis-soc"], ["mob"]],
  ["Quantum-Safe Data Center", "Data centers and large enterprises", "2 Quantum Safe Gateways, Zero Trust identity, certificate management, PQC assessment", ["quantum-safe-gateway", "crypto-agility", "quantum-readiness"], ["gov", "fsi", "mob"]],
];

/** Industry cluster of an industry page id (bfsi → fsi), or null when no pack is mapped. */
export const clusterOfIndustry = (id: string) => PACK_INDUSTRIES.find(([, , ids]) => ids.includes(id))?.[0] ?? null;
