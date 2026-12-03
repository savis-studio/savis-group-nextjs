/**
 * Copy for the company pages (services, about, culture, ESG, integrity, innovation, careers, investors, trust center),
 * taken from the mockup. Kept as typed data so Payload globals can replace it later without touching the pages.
 */
import type { LineIconName } from "@/lib/line-icons";
import { slugify } from "@/lib/slug";

export type Pair = [title: string, text: string];

/* ----------------------------- Services ----------------------------- */
export const SERVICE_STAGES: Array<{ title: string; text: string; items: string[]; icon: LineIconName }> = [
  { title: "Assess", icon: "compass", text: "Understand the need. Requirements, regulation and current systems.", items: ["Consulting & Advisory", "Readiness Programs"] },
  { title: "Design", icon: "draft", text: "Plan the solution. Architecture, security model and rollout plan.", items: ["Solution architecture", "Readiness by standard"] },
  { title: "Deploy", icon: "layers", text: "Build and integrate. Install, integrate, test and train your teams.", items: ["System Integration", "Software Engineering", "Digitization & Data Services"] },
  { title: "Operate", icon: "gauge", text: "Run it with you. 24/7 monitoring, support and continuous updates.", items: ["Cloud", "Managed Services", "Trust Services"] },
];

export const PROJECT_STEPS: Pair[] = [
  ["Assess", "Regulation, risks and readiness, before you build."],
  ["Design", "Architecture shaped around your systems and rules."],
  ["Build & integrate", "Engineering by the team that makes the technology."],
  ["Operate 24/7", "Managed services, trust services and support."],
  ["Improve", "Audits, upgrades and new capabilities over time."],
];

export const PROFESSIONAL_SERVICES: Array<[name: string, text: string, bullets: string[]]> = [
  ["Consulting & Advisory", "Strategy, architecture and regulation for digital trust programs.", [
    "Digital identity and trust strategy",
    "Regulatory compliance: international standards (ISO/IEC 27001, PCI DSS, NIST, OWASP, FIDO2, ETSI) and the banking, cybersecurity, data protection and digital identity rules of each market we serve",
    "Compliance assessment - Vietnam: Law on Electronic Transactions 2023, Decree 23/2025/ND-CP, Cybersecurity Law 116/2025/QH15, Personal Data Protection Law 91/2025/QH15, SBV Circulars 50/2024, 64/2024 and 77/2025/TT-NHNN",
    "Compliance assessment - EU: eIDAS 2.0, NIS2, DORA, PSD2/PSD3, GDPR, AML Regulation 2024/1624",
    "Compliance assessment - ASEAN: BSP Circulars 1213-1215 under AFASA, BSP Circular 1140 and Data Privacy Act 2012 (Philippines), MAS TRM Guidelines, Shared Responsibility Framework and PDPA (Singapore), BNM RMiT, e-KYC policy and PDPA (Malaysia)",
    "Compliance assessment - Australia & New Zealand: APRA CPS 234 and CPS 230, Scams Prevention Framework Act 2025, Privacy Act 1988, Digital ID Act 2024 (Australia), Privacy Act 2020 and Digital Identity Services Trust Framework Act 2023 (New Zealand)",
    "Compliance assessment - MENA: CBUAE Consumer Protection Regulation and Federal Decree-Laws 45/2021 and 46/2021 (UAE), SAMA Cyber Security Framework and PDPL (Saudi Arabia), CBE eKYC rules, Financial Cybersecurity Framework and Law 151/2020 (Egypt), Laws 18-07 and 15-04 (Algeria)",
    "Compliance assessment - Africa: CBN Risk-Based Cybersecurity Framework (2024) and Nigeria Data Protection Act 2023",
    "Compliance assessment - Latin America: CMN Resolution 4,893/2021, LGPD and ICP-Brasil (Brazil), SBS Resolution 504-2021 and Law 29733 (Peru), CMF RAN Chapter 20-10 and Law 21,719 (Chile)",
    "Compliance assessment - North America: NIST SP 800-63-4, FFIEC authentication guidance, NYDFS 23 NYCRR Part 500, GLBA Safeguards Rule (United States)",
    "Security and PKI architecture review",
  ]],
  ["Readiness Programs", "Assess, close the gaps and pass the audit.", ["WebTrust Readiness for certification authorities", "eIDAS 2.0 Readiness for trust services and wallets", "Quantum Readiness for post-quantum migration"]],
  ["Readiness by standard", "Programs that take you to a named audit or regulation: assess, close the gaps, pass.", ["WebTrust Readiness", "eIDAS 2.0 Readiness", "Quantum Readiness"]],
  ["System Integration", "Networks, security, systems and cloud, integrated with what you already run.", ["Network and security integration", "Core banking, government and ERP integration", "HSM, CA and signing infrastructure deployment", "Private and hybrid cloud"]],
  ["Software Engineering", "Platforms and apps built on SAVIS technology.", ["Mobile and web applications", "Cloud-native microservices and Open API", "Localization for national requirements"]],
  ["Digitization & Data Services", "Turn paper archives into searchable, trusted digital records.", ["Document digitization and data entry", "Data extraction and recognition", "Data conversion and migration", "Cloud storage", "Data security and encryption", "Scanner and equipment rental", "Certified data destruction"]],
  ["Cloud Transformation & Infrastructure", "From cloud strategy to daily operation of your infrastructure.", ["Cloud and data center consulting and design", "Cloud migration and modernization", "Hybrid and private cloud build", "Infrastructure operation", "Network infrastructure and integration", "Information system transformation", "Warranty and technical support"]],
  ["Managed Services", "Operate critical trust services around the clock.", ["24/7 SOC monitoring and incident response", "PKI, HSM and key management operations", "Application management under agreed SLAs"]],
  ["Trust Services", "Signing and timestamping operated by TrustCA.", ["TrustCA Timestamp Signing", "TrustCA Remote Signing as a service", "HSM as a Service"]],
  ["Solution architecture & design", "Target architecture, sizing and security design for your SAVIS deployment, aligned with your regulations.", ["Architecture workshops", "Sizing and high availability design", "Security and key ceremony design"]],
  ["Implementation & integration", "Install, configure and connect SAVIS products to your core systems, channels and identity providers.", ["Installation and configuration", "Integration with core and channel systems", "Testing and go-live support"]],
  ["Migration & upgrades", "Move from legacy PKI, HSM or authentication platforms and keep SAVIS products current.", ["Legacy platform migration", "Version upgrades", "Crypto-agility and PQC migration planning"]],
  ["Health checks & optimization", "Review a running deployment for security, performance and compliance gaps.", ["Configuration and security review", "Performance tuning", "Audit preparation"]],
  ["Training & knowledge transfer", "Hands-on training so your teams can operate and extend the platform with confidence.", ["Administrator training", "Developer and API training", "Operating procedures handover"]],
];

export const SUPPORT_SERVICES: Array<[string, string, string[]]> = [
  ["Service desk", "A single point of contact for incidents, requests and questions about your SAVIS products.", ["Ticket portal, email and phone", "Severity-based response targets", "Named contacts for your organization"]],
  ["Incident & problem management", "Restore service fast, then find and remove the root cause.", ["Remote diagnostics", "Root-cause analysis", "On-site support where required"]],
  ["Updates & security patches", "Keep products secure and compliant with tested updates and advisories.", ["Security advisories", "Tested patches and releases", "Upgrade guidance"]],
  ["Documentation & knowledge base", "Guides, API references and how-tos for administrators and developers.", ["Product documentation", "API references", "How-to articles"]],
];

/** Icon of each offering in the lists and the services menu. */
export const SERVICE_ICONS: Record<string, LineIconName> = {
  "Consulting & Advisory": "compass", "Readiness Programs": "shield", "Readiness by standard": "shield", "System Integration": "layers",
  "Software Engineering": "chip", "Digitization & Data Services": "chip", "Cloud Transformation & Infrastructure": "gauge",
  "Managed Services": "gauge", "Trust Services": "sign", "Solution architecture & design": "compass", "Implementation & integration": "layers",
  "Migration & upgrades": "tools", "Health checks & optimization": "shield", "Training & knowledge transfer": "cap",
  "Service desk": "headset", "Incident & problem management": "bolt", "Updates & security patches": "shield", "Documentation & knowledge base": "chip",
};

/** Anchor of an offering on /services, such as "svc-service-desk". */
export const serviceAnchor = (name: string): string => `svc-${slugify(name)}`;

/** The two lists of /services, ready for the offering blocks and the services menu. */
export const serviceOfferings = (list: Array<[string, string, string[]]>) =>
  list.map(([name, text, bullets]) => ({ id: serviceAnchor(name), name, text, bullets, icon: SERVICE_ICONS[name] ?? ("layers" as LineIconName) }));

/** Services behind each challenge card, by use-case id. */
export const CHALLENGE_SERVICES: Record<string, string[]> = {
  "remote-onboarding": ["System Integration", "Managed Services"],
  "passwordless-sca": ["System Integration", "Managed Services"],
  "remote-signing": ["Trust Services", "Readiness Programs"],
  "secure-payment": ["Consulting & Advisory", "Managed Services"],
  "national-abis-deduplication": ["Consulting & Advisory", "System Integration"],
  "open-banking": ["Software Engineering", "System Integration"],
};

export const ABOUT_STATS: Pair[] = [["22+", "years of digital trust"], ["200+", "international partners"], ["5,000+", "customers"]];

export const TRACK_RECORD: Pair[] = [
  ["Central bank modernization", "World Bank-funded program to modernize Vietnam’s central bank, the State Bank of Vietnam."],
  ["Banking & financial services in Vietnam", "Core trust, security and transaction systems for banks and financial institutions."],
  ["ICT for government and major cities", "ICT programs for the Ministry of Information and Communications and Vietnam’s largest cities."],
  ["Nearly 1,000 ICT projects", "Delivered over more than 20 years across Vietnam and Southeast Asia."],
];

export const GLANCE_STATS: Array<[string, string, string]> = [
  ["2004", "", "Founded in Vietnam"],
  ["22", "+", "years of national-grade ICT and digital trust"],
  ["10", "", "offices and headquarters on four continents"],
  ["700", "+", "engineers, experts, professors, PhDs and researchers"],
  ["~1,000", "", "ICT projects delivered over 20+ years"],
];

export const VISION_2030 = {
  title: "From the nation’s root of trust to the quantum era.",
  text: "By 2030, SAVIS will be the global digital trust company that nations and enterprises rely on - taking two decades of national-grade experience, from the national PKI we have deployed since 2006 to digital identity, qualified trust services and secure payments, into AI security and quantum-safe technology for markets on every continent.",
  steps: [
    ["2006", "Root of trust", "National PKI and root CAs that anchor a country’s digital signatures."],
    ["2019", "Qualified trust", "TrustCA QTSP, remote signing and mobile PKI - signatures on any phone."],
    ["Identity", "Secure identity", "Digital ID, national eID, biometrics and eKYC that people use every day."],
    ["Transactions", "Secure payment & government", "Open finance, transaction security, the SuperApp platform and the Digital Integration Platform."],
    ["2030", "AI security & quantum-safe", "Post-quantum cryptography, deepfake-resistant identity and AI-driven security operations."],
  ] as Array<[string, string, string]>,
};

export const MEMBER_COMPANIES = ["SAVIS Technology", "SAVIS Global", "SAVIS Digital", "SAVIS Semiconductor Inc", "Media-X Group"];
export const RESEARCH_LABS = ["AIoT Lab", "Quantum Lab"];
export const SECTORS_SERVED = ["Government", "Telco", "Banking & FSI", "Media & Television", "Enterprise", "Healthcare", "Education"];

export const STORY_INTRO = [
  "Founded in Hanoi in 2004, SAVIS Group has been at the forefront of Vietnam’s technology development, with a longstanding track record in deploying national Public Key Infrastructure (PKI) since 2006. Over more than 22 years of innovation and growth, SAVIS has developed a strong foundation in core technologies spanning Digital Identity, Trust Services, Secure Payments, National Root of Trust, Cybersecurity, Open Finance, and AI platforms.",
  "SAVIS has successfully delivered nearly 1,000 ICT projects across Vietnam and Southeast Asia, serving government agencies and public institutions, telecommunications, media and broadcasting, enterprises, healthcare, education, and banking and financial services.",
  "Today, with a team of more than 700 engineers, technology experts, and researchers operating across ten offices on four continents, SAVIS Group continues to deliver innovative, secure, and scalable technology solutions, empowering governments, businesses, and communities in their digital transformation journeys.",
];

export const STORY_ERAS: Array<{ years: string; title: string; text: string }> = [
  { years: "2004 – 2015", title: "The nation’s root of trust", text: "Founded in Hanoi in 2004, SAVIS began deploying national PKI in 2006 - the root CAs, time-stamping and validation services that anchor digital signatures for a whole country. From 2012, our Trusted Identity & Transaction Signing secured high-value payment channels and interbank transfers for State Bank of Vietnam units and credit institutions." },
  { years: "2016 – 2025", title: "Trust services, identity and platforms", text: "Ranked among Vietnam’s Top 10 IT companies for ten consecutive years since 2016. TrustCA was licensed by NEAC (Ministry of Information and Communications) in 2019 for remote digital signatures and is the first in Vietnam certified against EU eIDAS for qualified remote signing (QTSP), timestamp and eSeal services. Alongside it, SAVIS delivers mobile PKI, eKYC, open banking and digital government platforms for leading banks, ministries and provinces." },
  { years: "2026", title: "A global digital trust company", text: "On our 22nd anniversary, 4 November 2026, SAVIS set its course: own the core technology and take it to the world. TrustCA Qualified Remote Signing, QTSA and eSeal are certified against eIDAS 2.0 and NIS2, the SAVIS SuperApp platform won the ASOCIO Smart City Awards 2026, and ten offices now serve Asia-Pacific, the Middle East, Africa and the Americas." },
];

export const MISSION = "Build the trusted digital infrastructure that lets nations and enterprises serve people securely.";
export const SIGNATURE = "National-grade trust since 2006 - the same infrastructure that secures a country’s signatures, identities and payments, delivered to governments and enterprises worldwide.";
export const VALUES: Pair[] = [
  ["Trust first", "Security and integrity in every decision."],
  ["Mastery", "We own and understand our technology."],
  ["Customer outcomes", "We stay until it works."],
  ["Openness", "Standards, partners and honest advice."],
  ["Global ambition", "World-class standards in everything we build, for every market we serve."],
];

export const STRATEGY_DIRECTIONS: Pair[] = [
  ["Product-led", "Grow SAVIS-owned IP - SAM Appliance, Quantum Security Appliance, TrustPass and the SAVIS SuperApp platform - certified to international standards."],
  ["As a service", "Offer Digital Trust as a Service alongside on-premise delivery, so customers can start small and scale."],
  ["One core, national profiles", "Build once on ISO, ETSI, FIDO, W3C and NIST standards; configure profiles for eIDAS, NIST SP 800-63-4, Australia’s Digital ID Act and national frameworks."],
  ["Quantum-safe by design", "Crypto-agility and NIST post-quantum algorithms across products and services."],
  ["Global with partners", "Serve customers from ten offices on four continents, with technology and channel partners in each region."],
];

export const NAME_MEANING = {
  text: "SAVIS evokes the English word “savvy” - deep understanding and mastery of technology - and the Latin root sapere, “to be wise”. The name SAVIS carries the sound of wisdom and technological mastery. Each letter, S-A-V-I-S, traces a journey from Smart to Agile, Visionary, Innovative and Secure - affirming the confidence of a leading group that masters its own technology.",
  letters: [["S", "Smart"], ["A", "Agile"], ["V", "Visionary"], ["I", "Innovative"], ["S", "Secure"]] as Pair[],
};

export const MILESTONES: Pair[] = [
  ["2004", "SAVIS Group founded in Hanoi on 4 November 2004."],
  ["2006", "Began deploying national PKI - the root of trust for Vietnam’s digital signatures."],
  ["2012", "Trusted Identity & Transaction Signing for State Bank of Vietnam units and credit institutions: authentication for high-value payment channels and signing of interbank transfers."],
  ["2016", "Ranked among Vietnam’s Top 10 IT companies - ten consecutive years since 2016."],
  ["2019", "TrustCA licensed by NEAC, Ministry of Information and Communications, to provide remote digital signature services."],
  ["2021", "SAVIS was officially licensed to provide Remote Signing services and the first electronic authentication service for timestamping in Vietnam - TrustCA Qualified Timestamp."],
  ["2026", "TrustCA becomes the first in Vietnam certified against EU eIDAS for qualified remote signing (QTSP), timestamp and eSeal services, with NIS2, by TAYLLORCOX PCEB; Zero Trust partnership with Soliton. SAVIS SuperApp platform wins the ASOCIO Smart City Awards 2026; iBacNinh launched in Bac Ninh; SAVIS MRP AI wins a Sao Khuê Award. 22nd anniversary on 4 November: ten offices on four continents and a course set to become a global digital trust company."],
  ["2030", "Vision 2030 - from the nation’s root of trust to the quantum era."],
];

export const LEADERS: Array<{ group: string; people: Array<[name: string, role: string, focus: string]> }> = [
  {
    group: "Board of Management",
    people: [
      ["Steve Huang", "Executive Chairman, Group Holding", "Vision"],
      ["John Pham", "CEO & Founder", "Founder"],
      ["Tat Hoang Nguyen", "CEO & President", "Leadership"],
      ["Nathan Nguyen", "Chief Global Strategy Officer", "Strategy"],
      ["Dr Diego Vu", "Chief External Relations Officer · Member of the Strategy Council", "Partnerships"],
      ["Thomas Minh", "EVP, Chief Technology Officer", "Technology"],
    ],
  },
  {
    group: "Global sales leadership",
    people: [
      ["Steve Palmer", "EVP Global Sales, APAC", "APAC"],
      ["Andy Nguyen", "Regional Sales Director, ANZ", "ANZ"],
      ["Martin Lee", "EVP Global Sales, LATAM", "LATAM"],
      ["Dhaki Khan", "EVP Global Sales, MENA", "MENA"],
    ],
  },
];

/* ----------------------------- Culture ----------------------------- */
export const CULTURE_HOW: Pair[] = [
  ["Decisive", "We commit and deliver."],
  ["Creative", "We look for the better way."],
  ["Strong", "We stand behind what we build."],
  ["Agile", "We adapt fast, together."],
];

export const CULTURE_LIFE: Array<[label: string, title: string, text: string]> = [
  ["Growth", "Learn and grow", "Full onboarding and training for every new S-er - technical and soft skills - taught by senior engineers. Leaders mentor hands-on, every idea for a better process is welcome, and checkpoints every six months open the path to Leader and Manager roles."],
  ["Recognition", "Recognition", "S-Awards each year for Star of the Year, Outstanding Employee and Rising Star, and long-service honours at 5, 10 and 15 years. Colleagues who make an exceptional contribution can share in the company’s success."],
  ["Well-being", "Well-being", "S-Health Care Day for every employee each year, support for birthdays, weddings, illness and maternity, and holiday and year-end bonuses."],
  ["People", "Together", "Work hard, play hard: S-Teambuilding, the founding-day Olympics and SAVIS Run, the Year End Party, MasterChef on 8 March, 20 October, Mid-Autumn and monthly birthdays."],
];

export const CULTURE_STORIES: Array<{ tag: string; date: string; title: string; text: string; quote: string }> = [
  { tag: "Teambuilding", date: "July 2026", title: "S-Teambuilding 2026: Ride the Infinite Wave", text: "At Lăng Cô Bay in Hue, three teams - All-in-one, Visilead and Long Phung Sum Vay - competed in relay, ball-collection and “magic flying carpet” challenges built on coordination and trust. At the gala dinner, Chairman Steve Huang set out the group’s direction: platform growth, AI security and a wider partner ecosystem across Asia-Pacific and beyond. S-Award 2026 honoured colleagues with 5, 10 and 15 years at SAVIS.", quote: "One Team – One Dream" },
  { tag: "Well-being", date: "October 2025", title: "S-Health Care Day 2025: 100% Strong", text: "Every year SAVIS invites all employees to a full health check - general, imaging and laboratory screening with a partner clinic. The Board of Management sees physical and mental well-being as the foundation of sustainable growth, not a perk.", quote: "Healthy people, strong company" },
  { tag: "Year End Party", date: "January 2025", title: "S-Revolution: Fire It Up", text: "The 2024 Year End Party marked SAVIS’s 20-year milestone. The S-Awards recognized the Star of the Year - an engineer behind open banking, e-signature, remote signing and bank PKI projects - together with Outstanding Employee and Rising Star awards, before teams took the stage in the S-Talent Show.", quote: "Creative yet determined, agile yet powerful" },
  { tag: "Anniversary", date: "November 2023", title: "19 years: Shaping Digital Future Together", text: "On SAVIS’s 19th birthday, colleagues with more than ten years of service received certificates and medals, standout project teams were honoured, and prizes went to the winners of the SAVIS Run Challenge, the Team Unleashed photo contest and the “SAVIS in me” story contest.", quote: "Shaping Digital Future Together" },
  { tag: "Workplace", date: "Every day", title: "Small corners, big ideas", text: "Our Hanoi office mixes focus and fun: green corners, a teamwork corner, a “chill” zone for coffee after deep work, monthly birthday parties and seasonal celebrations from Mid-Autumn to Christmas.", quote: "A place you want to come back to" },
];

/* ----------------------------- ESG & Integrity ----------------------------- */
export const ESG_PILLARS: Array<{ letter: string; title: string; points: string[] }> = [
  { letter: "E", title: "Environment", points: ["ISO 14001:2015 certified environmental management system.", "Paperless by design: e-contracts, remote signing, trusted archives and digital government services replace paper, printing, couriers and travel for our customers.", "Efficient delivery: shared platforms and cloud or appliance options sized to each deployment."] },
  { letter: "S", title: "Social", points: ["Digital inclusion: national digital identity, civil registration and one-app public services bring government to every phone.", "Digital public goods: SAVIS CRVS is built on OpenCRVS, and we work with the MOSIP open-source identity platform.", "Our people: more than 700 engineers, experts and researchers who learn, grow and celebrate together.", "Education: open labs and student visits share our technology with the next generation."] },
  { letter: "G", title: "Governance", points: ["ISO/IEC 27001:2022 information security and ISO 9001:2015 quality management.", "Standards first: products built to eIDAS 2.0, NIS2, FIDO2, PSD2 and Vietnam’s regulation.", "Integrity & compliance principles for how we work with customers, partners and suppliers."] },
];

export const ESG_IMPACT: Array<[sdg: string, title: string, text: string]> = [
  ["SDG 16.9", "Legal identity for all", "Birth registration, national ID and digital identity that let people prove who they are."],
  ["SDG 16.6", "Effective public institutions", "Digital public services and integration from central to local government."],
  ["SDG 8.10", "Access to financial services", "Remote onboarding and secure digital banking for more people."],
  ["SDG 12", "Responsible consumption", "Paperless contracts, signatures and archives."],
];

export const INTEGRITY_PRINCIPLES: Pair[] = [
  ["Code of conduct", "Honesty, fairness and respect in how we work with customers, partners, colleagues and communities."],
  ["Anti-bribery & anti-corruption", "No bribes, kickbacks or improper payments - directly or through third parties - in any market."],
  ["Data protection & privacy", "Personal data handled lawfully and minimally, in line with Vietnam’s personal data protection law and GDPR where it applies."],
  ["Information security", "An ISO/IEC 27001:2022 information security management system and security-by-design products."],
  ["Export control & sanctions", "Cryptographic products and services supplied in line with applicable export-control and sanctions rules."],
  ["Fair competition", "We compete on the quality of our technology and service, and respect competition law."],
  ["Responsible AI", "AI that is explainable, privacy-preserving and overseen by people, especially in identity and fraud decisions."],
  ["Responsible supply chain", "We expect partners and suppliers to share our standards on ethics, security and labor."],
  ["Conflicts of interest", "Business decisions are made in the interest of customers and the company, never for personal gain."],
];

export const MANAGEMENT_SYSTEMS: Pair[] = [
  ["eIDAS 2.0 · NIS2", "TrustCA Qualified Remote Signing, QTSA and eSeal - TAYLLORCOX PCEB 26/08/10, valid to 9 Aug 2028"],
  ["ISO/IEC 27001:2022", "Information security management"],
  ["ISO 9001:2015", "Quality management"],
  ["ISO 14001:2015", "Environmental management"],
];
