// Regulatory coverage by market (Trust Center), as in the mockup: [group, market, standards].
const REG: Array<[string, string, string[]]> = [
  ["International", "Global standards", ["ISO/IEC 27001 and 27701", "PCI DSS v4.0.1", "NIST CSF 2.0", "NIST SP 800-63-4", "NIST FIPS 203, 204 and 205 (post-quantum)", "OWASP MASVS, MASTG and API Security Top 10", "FIDO2 / WebAuthn", "ETSI EN 319 401, 411 and 421", "CSC API", "WebTrust for CAs", "FATF Recommendations"]],
  ["Vietnam", "Vietnam (HQ)", ["Law on Electronic Transactions 20/2023/QH15", "Decree 23/2025/ND-CP on e-signatures and trust services", "Cybersecurity Law 116/2025/QH15", "Personal Data Protection Law 91/2025/QH15 and Decree 356/2025/ND-CP", "SBV Circulars 50/2024/TT-NHNN, 64/2024/TT-NHNN and 77/2025/TT-NHNN", "Decree 85/2016/ND-CP, Circular 12/2022/TT-BTTTT and TCVN 11930:2017"]],
  ["ASEAN", "Singapore", ["MAS Technology Risk Management Guidelines", "MAS Shared Responsibility Framework", "Personal Data Protection Act 2012"]],
  ["ASEAN", "Philippines", ["BSP Circulars 1213-1215 under AFASA", "BSP Circular 1140 on IT risk management", "Data Privacy Act 2012 (RA 10173)"]],
  ["ASEAN", "Malaysia", ["BNM Risk Management in Technology (RMiT)", "BNM e-KYC policy", "Personal Data Protection Act 2010"]],
  ["Australia & New Zealand", "Australia", ["APRA CPS 234 Information Security", "APRA CPS 230 Operational Risk Management", "Scams Prevention Framework Act 2025", "Privacy Act 1988", "Digital ID Act 2024"]],
  ["Australia & New Zealand", "New Zealand", ["Privacy Act 2020", "Digital Identity Services Trust Framework Act 2023"]],
  ["EU", "European Union", ["eIDAS 2.0 (Regulation 2024/1183)", "NIS2 Directive", "DORA", "PSD2 / PSD3 and the Payment Services Regulation", "GDPR", "AML Regulation 2024/1624", "Cyber Resilience Act"]],
  ["Middle East & North Africa", "United Arab Emirates", ["CBUAE Consumer Protection Regulation", "Federal Decree-Law 45/2021 on personal data protection", "Federal Decree-Law 46/2021 on electronic transactions and trust services"]],
  ["Middle East & North Africa", "Saudi Arabia", ["SAMA Cyber Security Framework", "Personal Data Protection Law (PDPL)"]],
  ["Middle East & North Africa", "Egypt", ["CBE eKYC rules", "CBE Financial Cybersecurity Framework", "Law 151/2020 on personal data protection"]],
  ["Middle East & North Africa", "Algeria", ["Law 18-07 on personal data protection, as amended by Law 25-11", "Law 15-04 on electronic signature and certification"]],
  ["Africa", "Nigeria", ["CBN Risk-Based Cybersecurity Framework for DMBs and PSBs (2024)", "Nigeria Data Protection Act 2023"]],
  ["Latin America", "Brazil", ["CMN Resolution 4,893/2021 on cybersecurity", "LGPD (Law 13,709/2018)", "ICP-Brasil (MP 2,200-2/2001)", "Open Finance Brasil"]],
  ["Latin America", "Peru", ["SBS Resolution 504-2021 on information security and cybersecurity", "Personal Data Protection Law 29733"]],
  ["Latin America", "Chile", ["CMF RAN Chapter 20-10 on information security and cybersecurity", "Personal Data Protection Law 21,719"]],
  ["North America", "United States", ["NIST SP 800-63-4", "FFIEC authentication guidance (2021)", "NYDFS 23 NYCRR Part 500", "GLBA Safeguards Rule"]],
];

const OWN = ["International", "Vietnam", "EU"];

/** Rows for DataTable: market (with its region underneath when different) and the standards in one line. */
export const REGULATORY_ROWS = REG.map(([group, market, items]) => ({
  market,
  region: group !== market && !OWN.includes(group) ? group : "",
  standards: items.join(" · "),
}));
