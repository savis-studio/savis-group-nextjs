import graphics from "@/data/mockup/graphics.json";

const DEV = graphics.dev as Record<string, string>;

const KEYS: Array<[string, string, string, string]> = [
  ["kb", "TrustPass Key Bio", "TP-KB1", "USB-C · NFC · fingerprint"], ["kn", "TrustPass Key NFC", "TP-KN1", "USB-C · NFC · PIN"],
  ["kp", "TrustPass Key Pro", "TP-KP1", "USB-C · NFC · BLE"], ["kd", "TrustPass Key Dual", "TP-KD1", "USB-A · USB-C · NFC · PIN"],
];
const CARDS: Array<[string, string, string, string]> = [
  ["c1", "TrustPass Card", "TP-C1", "FIDO2 · PIN · NFC / contact"], ["cb1", "TrustPass Card Bio", "TP-CB1", "FIDO2 · match-on-card fingerprint"],
  ["sc", "TrustPass Sign Card", "TP-DS1", "E-paper display · keypad · OCRA"], ["otp", "TrustPass OTP Card", "TP-DO1", "Display · TOTP SHA-256, 60 s"],
  ["view", "TrustPass View Card", "TP-DV1", "E-paper · battery-free, NFC-powered"],
];

function Gallery({ items, cls }: { items: typeof KEYS; cls: string }) {
  return (
    <div className={`dgal ${cls}`}>
      {items.map(([k, name, code, spec]) => (
        <figure key={k} className="dg-it">
          <div className="dg-img"><img src={DEV[k]} alt={`${name} product render`} loading="lazy" /></div>
          <figcaption><b>{name}</b><span>{code} · {spec}</span></figcaption>
        </figure>
      ))}
    </div>
  );
}

function Wide({ k, alt, title, text }: { k: string; alt: string; title: string; text: string }) {
  return (
    <figure>
      <div className="dg-wide"><img src={DEV[k]} alt={alt} loading="lazy" /></div>
      <figcaption><b>{title}</b><span>{text}</span></figcaption>
    </figure>
  );
}

/** Product renders shown in the details of the three hardware products. */
export function ProductVisual({ kind }: { kind: string }) {
  if (kind === "trustpass") {
    return (
      <div className="dreal">
        <h3 className="dt-h3" style={{ marginTop: 0 }}>Security keys</h3>
        <Gallery items={KEYS} cls="keys" />
        <h3 className="dt-h3">FIDO2 cards and display cards</h3>
        <Gallery items={CARDS} cls="cards" />
        <p className="dt-note">Product renders; not to scale. Specifications may change between production batches.</p>
      </div>
    );
  }
  if (kind === "sam") {
    return (
      <div className="dreal">
        <Wide k="sam" alt="SAM appliance 1U render" title="SAM appliance · 1U" text="General-purpose and payment HSM inside · FIPS 140-3 Level 3 / EN 419 221-5 certified HSM · identity, authentication, PKI, signing and transaction signing on one platform" />
      </div>
    );
  }
  if (kind === "qssg") {
    return (
      <div className="dreal qssg-real">
        <Wide k="qf" alt="Quantum Security Appliance 2U, front panel render" title="Front · operator interface" text="Service USB for the HSM only · 8 status LEDs: PWR, STATUS, ALARM, HA, HSM, TPM, FIPS, FAN · front air intake" />
        <Wide k="qr" alt="Quantum Security Appliance 2U, rear panel render" title="Rear · network I/O and power" text="DPU card: 2 optical data ports + 1 management · 4 × SFP+/SFP28 10/25 GbE · 2 × RJ45 1/10 GbE · 1 × RJ45 GbE management · 2 × hot-swap Platinum PSUs" />
        <div className="dt-steps">
          {['2U · 19" rack', "438 mm wide", "88.1 mm high", "650 mm deep", "Front → rear airflow", "TPM · HSM · FIPS"].map((t) => <span key={t}>{t}</span>)}
        </div>
        <p className="dt-note">Design renders.</p>
      </div>
    );
  }
  return null;
}
