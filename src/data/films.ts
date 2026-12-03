/** The SAVIS videos hosted with the website (public/video). */
export type FilmId = "brand" | "services";

export interface Film {
  src: string;
  poster: string;
  /** Heading of the card that opens the video. */
  title: string;
  text: string;
  /** Name of the video, shown under the player. */
  label: string;
}

export const FILMS: Record<FilmId, Film> = {
  brand: {
    src: "/film/savis-group-2030.mp4",
    poster: "/images/company/film-group-2030.jpg",
    title: "Our history, vision, growth and global reach",
    text: "Twenty-two years of digital trust, from Vietnam to the world, in under two minutes.",
    label: "SAVIS Group 2030: our history, vision, growth and global reach",
  },
  services: {
    src: "/video/film-services.mp4",
    poster: "/images/company/film-services.jpg",
    title: "Assess, design, deploy and operate.",
    text: "How SAVIS services take a project from the first assessment to day-to-day operation.",
    label: "SAVIS Services: Assess, design, deploy and operate",
  },
};

/**
 * Product films from the mockup, by product slug: [slug, name, one-line description].
 * Put the files in public/video/<slug>.mp4 and public/images/video/<slug>.jpg; a film whose files are missing stays hidden
 * (see src/lib/films-server.ts).
 */
export const PRODUCT_FILM_DEFS: Array<[slug: string, name: string, text: string]> = [
  ["trustonboard", "SAVIS TrustOnboard", "Remote onboarding and identity verification on one platform"],
  ["sam-appliance", "SAM Appliance", "An all-in-one solution for data encryption, digital signature authentication and mobile identification"],
  ["quantum-safe-gateway", "Quantum Safe Gateway", "Post-quantum encryption for existing connections"],
  ["trustpass", "TrustPass Authentication", "Hardware authenticators for strong sign-in"],
  ["superapp-mgov", "SAVIS SuperApp platform", "Digital Engagement Platform for Citizens, Businesses and Government"],
  ["digital-car-key", "Digital Car Key", "Your phone becomes your car key"],
  ["national-eid-trust", "National eID Trust", "The full national identity lifecycle"],
  ["digital-id-wallet", "Digital ID Wallet", "ID, licenses and certificates on the phone"],
  ["vneid-integration", "VNeID Integration", "Verify customers through Vietnam's national eID"],
  ["savis-abis", "SAVIS ABIS", "Multimodal face and fingerprint identification"],
  ["touchless-fingerprint", "SAVIS Touchless Fingerprint", "Four fingerprints from any smartphone camera"],
  ["liveness-deepfake", "SAVIS Liveness & Deepfake Defense", "Stop spoofs and deepfakes on-device"],
  ["passwordless", "FIDO2 Passwordless Identity", "Passkeys that replace passwords and OTPs"],
  ["3d-secure", "3D Secure 2.0", "Safer card-not-present payments"],
  ["tokenization", "Tokenization", "Secure tokens in place of card and account data"],
  ["digital-banking-platform", "Digital Banking Platform", "Digital channels for retail and SME banking"],
  ["open-banking-suite", "Open Banking Suite", "Everything a bank needs to open APIs safely"],
  ["remote-signing", "TrustCA Remote Signing", "Sign from any device, keys stay in the HSM"],
  ["trustca-timestamp", "TrustCA Timestamp", "Enhancing the legal value of the documents"],
  ["trustca-ekyc-biometric", "TrustCA eKYC Biometric", "Verify the person and issue a certificate in one flow"],
  ["paperless", "SAVIS Paperless", "Signed, timestamped and archived workflows"],
  ["trustca-va-ra", "TrustCA VA/RA", "Certificate validation and registration services"],
  ["ecertify", "SAVIS eCertify", "Tamper-evident digital certificates and diplomas"],
  ["national-pki", "National PKI", "The root of trust for a country's digital services"],
  ["pki-in-a-box", "PKI in a Box", "A complete public key infrastructure in one appliance"],
  ["timestamp-tsa", "Timestamp Authority (TSA)", "On-premise trusted time-stamping"],
  ["signing-gateway", "Signing Gateway", "One route for every signing and verification request"],
  ["signing-server", "SAVIS Signing Server", "High-volume signing and organizational seals"],
  ["pki-token", "PKI Token", "Certificates and keys on a USB token for signing and login"],
  ["smart-card-piv", "Smart Card PIV", "PIV-compatible ID cards for staff and citizens"],
  ["crypto-bio-token", "Crypto Bio Token", "A cryptographic token unlocked by fingerprint"],
  ["smart-virtual-card", "Smart Virtual Card", "A smart card on the phone for ID, access and payments"],
  ["fraud-prevention", "Fraud Prevention & Risk Management", "Stop identity fraud in real time"],
  ["device-intelligence", "Device Intelligence", "Score every device's risk before login or payment"],
  ["device-fingerprint-sdk", "Device Fingerprint SDK", "Recognize devices to stop bots and account takeover"],
  ["rasp-plus", "RASP+", "Runtime protection for mobile apps against tampering"],
  ["trustshield", "TrustShield", "App protection that feeds threat signals into every transaction"],
  ["webtrust-readiness", "WebTrust Readiness", "Get your CA ready for the WebTrust audit"],
  ["eidas-readiness", "eIDAS 2.0 Readiness", "Prepare trust services and wallets for eIDAS 2.0"],
  ["savis-soc", "SAVIS AI SOC", "AI-powered monitoring, detection and response"],
  ["cyber-security", "SAVIS Cyber Security", "Network, application, endpoint and data security"],
  ["zero-trust-gateway", "Zero Trust Gateway Appliance", "Verify every request before access"],
  ["secure-enterprise-browser", "Secure Enterprise Browser", "Zero-trust policy where work happens"],
  ["data-encryption", "Data Encryption & Protection", "Protect data at rest and in transit"],
  ["econtract", "Smart eContract", "Create, sign and manage contracts end to end"],
  ["go-invoice", "SAVIS eInvoice", "Electronic invoicing made simple"],
  ["blockchain-framework", "Blockchain Framework", "Permissioned blockchain with HSM-protected keys"],
  ["stablecoin", "Stablecoin Platform", "Issue and redeem fiat-backed digital tokens"],
  ["cbdc", "CBDC Platform", "Central bank digital currency, from pilot to distribution"],
  ["rwa-tokenization", "RWA Tokenization", "Bonds, funds and property as regulated digital tokens"],
  ["crypto-custody", "Crypto Wallet & Custody", "Institutional custody with HSM and multi-party keys"],
  ["savis-idms", "SAVIS IDMS", "National identity management"],
  ["savis-idvs", "SAVIS IDVS", "National identity verification for banks, telcos and agencies"],
  ["id-verification", "ID Verification", "Check that ID cards and passports are genuine"],
  ["decentralized-identity", "Decentralized Identity (DID)", "Self-sovereign IDs and verifiable credentials"],
  ["mobile-pki-identity", "Mobile Identity PKI", "Identity and signing keys protected on the phone"],
  ["face-biometrics", "SAVIS Face Biometrics", "Fast face matching for onboarding and login"],
  ["palm-biometrics", "SAVIS Palm Biometrics", "Touchless palm recognition from phone or kiosk"],
  ["enrollment-station", "SAVIS Enrollment Station", "Fixed stations and rugged mobile kits"],
  ["enrollment-suite", "SAVIS Enrollment Suite", "Guided registration for stations and mobile kits"],
  ["mosip-integration", "SAVIS MOSIP Integration", "Open-source national ID on MOSIP"],
  ["cryptoid", "SAVIS CryptoID", "Identity in a digitally signed QR code"],
  ["sam-auth-server", "SAM Auth Server", "An all-in-one strong authentication solution for data encryption, digital signature authentication and mobile identification"],
  ["trustsign-mobile", "TrustSign Mobile", "Approve signatures and transactions from the phone"],
  ["mobile-identity-sca", "Mobile Identity SCA", "Strong customer authentication on the phone"],
  ["smartotp-plus", "SmartOTP+", "Soft-token OTP with device binding and SIM-swap protection"],
  ["iam-ciam", "IAM & CIAM", "Workforce and customer identity with single sign-on"],
  ["credential-management", "Credential Management System", "digital-first credentials, ID cards and tokens"],
  ["ai-automation", "AI & Intelligent Automation", "fewer errors on air, faster back-office decisions"],
  ["gp-hsm", "GP HSM", "Hardware security for keys, signing and encryption"],
  ["kms", "Key Management System (KMS)", "One lifecycle for every encryption key"],
  ["hsm-as-a-service", "HSM as a Service", "Dedicated HSMs, consumed as a cloud service"],
  ["quantum-vault", "Quantum Vault", "Post-quantum protection for keys and secrets"],
  ["quantum-safe-storage", "Quantum Safe Storage", "Data protected against harvest-now, decrypt-later"],
  ["crypto-agility", "Crypto Agility", "Switch algorithms by policy, ready for post-quantum"],
  ["quantum-readiness", "Quantum Readiness Program", "Your phased roadmap to post-quantum cryptography"],
  ["pqc-suite", "PQC Suite", "Post-quantum cryptography for migration and hybrid deployment"],
  ["qkd", "QKD", "Quantum key distribution with technology partners"],
  ["quantum-communication", "Quantum Communication", "Quantum-secured communication pilots"],
  ["savis-crvs", "SAVIS CRVS", "Digital civil registration on OpenCRVS"],
  ["egate", "SAVIS eGate", "Public service portal and one-stop electronic system"],
  ["lgsp", "SAVIS Digital Integration Platform", "Connect government services, secure every API"],
  ["one-stop-shop", "One-Stop-Shop", "Single-window processing for administrative procedures"],
  ["smart-kiosk", "Smart Kiosk", "Self-service with identity verification"],
  ["smart-city", "Smart City Solution", "One platform for city sensors, services and data"],
  ["ai-camera", "AI Camera Security", "Real-time incident and intrusion detection"],
  ["iot-devices", "IoT Devices", "Connected devices and gateways for cities and enterprises"],
  ["iot-device-security", "IoT Device Security", "Certificates and signed firmware for every device"],
  ["open-api", "SAVIS Open API", "API management for standardized banking APIs"],
  ["open-finance-api", "Open Finance API", "Standardized APIs beyond banking"],
  ["open-banking-portal", "Open Banking Portal", "A developer portal for third-party providers"],
  ["consent-management", "Consent Management", "Collect, track and prove customer consent"],
  ["tpp-manager", "TPP Manager", "Onboard and monitor third-party providers"],
  ["api-security-transaction-signing", "API Security & Transaction Signing", "Every payment bound to the customer"],
  ["payment-hsm", "Payment HSM", "Hardware security for card and payment processing"],
  ["palm-biometric-payment", "Palm Biometric Payment", "Pay with the palm of your hand"],
  ["mobile-ewallet", "Mobile eWallet", "A white-label e-wallet hardened against fraud"],
  ["data-lake-bi", "SAVIS Data Lake & BI", "One data lake with dashboards and reporting"],
  ["ai-kpi", "SAVIS AI KPI", "AI-assisted KPI tracking and dashboards"],
  ["cdp-360", "CDP 360 Big Data", "Unified customer profiles"],
  ["savis-mdm", "SAVIS MDM", "Digital document management"],
  ["trusted-archive", "Trusted Archive 2.0", "Electronic records that stay legally valid"],
  ["earchive-box", "eArchive Box", "An on-premise archive appliance"],
  ["smart-ocr", "Smart OCR", "AI-powered optical character recognition solution"],
  ["bpm-paperless", "SAVIS BPM Paperless", "Process automation solutions & digital document management"],
  ["smart-eform", "Smart eForm", "Digital forms with validation and e-signing"],
  ["mrp-ai", "SAVIS MRP AI", "AI for planning and producing content"],
  ["cms-ai-hub", "CMS AI Hub", "An AI-powered content hub"],
  ["mam-intelligent-automation", "MAM Intelligent Automation", "Searchable media archives with AI"],
  ["converged-newsroom", "Converged Newsroom", "One newsroom for TV, web and social"],
  ["playout-cg", "Playout & CG", "Channel playout and real-time graphics"],
  ["media-trust-hub", "SAVIS Media Hub", "A trust layer for broadcasters"],
  ["forensic-watermarking", "Forensic Watermarking & Multi-DRM", "Trace and prevent content piracy"],
  ["dx-open-healthcare", "SAVIS OpenHealth Platform", "A connected digital hospital"],
];

/** A product film: shown on its pillar page and next to the product. */
export interface ProductFilm extends Film {
  /** Pillar id (identity, cyber, gov, finance, ai). */
  pillar: string;
  /** Product the film is about; its chip on the pillar page gets a play mark. */
  product?: string;
}
