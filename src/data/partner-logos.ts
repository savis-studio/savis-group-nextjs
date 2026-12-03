// Technology partner groups and logo files, as in the mockup. Names without a file show as text.
export const TECH_PARTNER_GROUPS: Array<[string, string[]]> = [
  ["Identity, PKI & trust services", ["DigiCert", "Entrust", "SAVYINT", "Keyfactor", "Kryptus", "Sefira", "Ping Identity", "Thales", "Curity", "Yubico", "IDEX Biometrics", "Soliton"]],
  ["Cybersecurity & networking", ["Palo Alto Networks", "Check Point", "Cisco", "F5", "Akamai", "Cloudflare", "Imperva", "Forescout", "SAVYINT", "Juniper", "Trellix", "TrendAI", "Citrix", "CDNetworks", "Talsec"]],
  ["Open banking & fintech", ["SAVYINT", "BIAN", "OpenLegacy", "Salt Edge", "TESOBE", "Fiorano"]],
  ["Cloud, data & infrastructure", ["Microsoft", "Google Cloud", "Oracle", "IBM", "Red Hat", "VMware", "NVIDIA", "Dell Technologies", "HPE", "HP", "NetApp", "Gigabyte", "MongoDB", "Elastic", "OpenText"]],
  ["Assessment & certification", ["ControlCase", "TÜViT", "TAYLLORCOX", "CCLab"]],
];

const P = (f: string) => `/images/partners/${f}.png`;
export const PARTNER_LOGO: Record<string, string> = {
  Akamai: P("akamai"), CDNetworks: P("cdnetworks"), "Check Point": P("check-point"), Cisco: P("cisco"), Citrix: P("citrix"), Cloudflare: P("cloudflare"),
  F5: P("f5"), Forescout: P("forescout"), Imperva: P("imperva"), Juniper: P("juniper"), Trellix: P("trellix"), TrendAI: P("trendai"), Thales: P("thales"),
  "Palo Alto Networks": P("palo-alto-networks"), SAVYINT: P("savyint"), Talsec: P("talsec"), Curity: P("curity"), DigiCert: P("digicert"), Entrust: P("entrust"),
  "IDEX Biometrics": P("idex-biometrics"), Keyfactor: P("keyfactor"), Kryptus: P("kryptus"), "Ping Identity": P("ping-identity"), Sefira: P("sefira"),
  Soliton: P("soliton"), Yubico: P("yubico"), CCLab: P("cclab"), ControlCase: P("controlcase"), TAYLLORCOX: P("tayllorcox"), "TÜViT": P("tuvit"),
  "Dell Technologies": P("dell-technologies"), Elastic: P("elastic"), Gigabyte: P("gigabyte"), "Google Cloud": P("google-cloud"), HP: P("hp"), HPE: P("hpe"),
  IBM: P("ibm"), OpenText: P("opentext"), Microsoft: P("microsoft"), MongoDB: P("mongodb"), NVIDIA: P("nvidia"), NetApp: P("netapp"), Oracle: P("oracle"),
  "Red Hat": P("red-hat"), VMware: P("vmware"), Fiorano: P("fiorano"), "Salt Edge": P("salt-edge"), TESOBE: P("tesobe"), OpenLegacy: P("openlegacy"), BIAN: P("bian"),
};

const M = (f: string) => `/images/memberships/${f}.png`;
export const MEMBER_LOGO: Record<string, string> = {
  "FIDO Alliance": M("fido-alliance"), "Cloud Signature Consortium (CSC)": M("cloud-signature-consortium"), "GO.eIDAS": M("go-eidas"),
  "International Council on Archives (ICA)": M("ica"), AMWA: M("amwa"), VINASA: M("vinasa"), "PKI Consortium": M("pki-consortium"), BIAN: M("bian"),
  "Open Timestamp Standard Association": M("open-timestamps"), IDPro: M("idpro"), NCA: M("nca"), "OpenID Foundation": M("openid"),
};
export const MEMBER_URL: Record<string, string> = {
  "FIDO Alliance": "https://fidoalliance.org/", "Cloud Signature Consortium (CSC)": "https://cloudsignatureconsortium.org/", "GO.eIDAS": "https://go.eid.as/",
  "International Council on Archives (ICA)": "https://www.ica.org/", AMWA: "https://www.amwa.tv/", VINASA: "https://vinasa.org.vn/", NCA: "https://nca.org.vn/",
  "PKI Consortium": "https://pkic.org/", IDPro: "https://idpro.org/", "OpenID Foundation": "https://openid.net/", BIAN: "https://bian.org/",
  "Open Timestamp Standard Association": "https://opentimestamps.org/",
};
