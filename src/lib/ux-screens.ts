import { UX_ICONS } from "@/data/ux-icons";

const ico = (k: string, sz: number) =>
  `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UX_ICONS[k] ?? ""}</svg>`;

function qrSvg(): string {
  let r = "";
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const f = (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5);
    const on = f ? (x % 6 === 0 || x % 6 === 2 || y % 6 === 0 || y % 6 === 2) || (x % 6 === 1 && y % 6 === 1) : (x * 7 + y * 13 + x * y) % 3 === 0;
    if (on) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg viewBox="-1 -1 11 11" width="96" height="96" fill="currentColor" aria-hidden="true">${r}</svg>`;
}

/** Extra data of a flow step (the fourth item): labels, rows or a few strings, depending on the screen. */
export type ScreenExtra = unknown;

/** Body of one phone or desktop screen of a use-case flow. The mockup's screen() ported to a string. */
export function screenHtml(type: string, ex?: ScreenExtra): string {
  const btn = (l: string) => `<span class="sc-btn">${l}</span>`;
  const big = (k: string) => `<div class="sc-big">${ico(k, 44)}</div>`;
  const arr = (Array.isArray(ex) ? ex : []) as unknown[];
  switch (type) {
    case "scan": return `<div class="sc-scan"><div class="sc-idcard"><i></i><b></b><b style="width:60%"></b><b style="width:40%"></b></div></div><span class="sc-cap">Align the card in the frame</span>`;
    case "nfc": return big("nfc") + `<span class="sc-cap">Hold the card to the phone</span><div class="sc-prog"><i style="width:70%"></i></div>`;
    case "face": return `<div class="sc-face">${ico("face", 56)}</div><span class="sc-cap">Look at the camera</span>`;
    case "fingerprint": case "bio": return big("finger") + `<span class="sc-cap">Touch the sensor to confirm</span>`;
    case "form": return ((arr.length ? arr : ["Field", "Field", "Field"]) as string[]).map((l) => `<label class="sc-lbl">${l}<i></i></label>`).join("") + btn("Continue");
    case "review": return `<div class="sc-kv">${(arr as string[][]).map((r) => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join("")}</div>` + btn("Confirm");
    case "approve": { const e = (arr.length ? arr : ["", "", ""]) as string[]; return `<span class="sc-cap" style="margin:0">${e[1]}</span><b class="sc-amt">${e[0]}</b><span class="sc-cap" style="margin:0">${e[2]}</span><div class="sc-two"><span class="sc-btn ghost">Decline</span><span class="sc-btn">Approve</span></div>`; }
    case "sign": return `<div class="sc-doc"><b></b><b></b><b style="width:70%"></b><b></b><b style="width:50%"></b><svg viewBox="0 0 100 24" class="sc-sig"><path d="M4 18c10-14 16 6 24-2s12-10 18 0 14-6 22-10 18 4 28-2" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></div>` + btn("Sign");
    case "otp": return `<span class="sc-cap">Enter the code to activate your signature</span><div class="sc-otp">${"482915".split("").map((d) => `<i>${d}</i>`).join("")}</div>` + btn("Sign now");
    case "success": return `<div class="sc-ok">${ico("check", 40)}</div><span class="sc-cap"><b style="color:var(--ink)">Done</b></span>`;
    case "verify": return `<div class="sc-ok" style="background:#00A86B">${ico("shield", 40)}</div><div class="sc-kv"><div><span>Signature</span><b>Valid</b></div><div><span>Timestamp</span><b>Trusted</b></div></div>`;
    case "consent": return `<div class="sc-list">${(arr as string[]).map((l) => `<div><span>${l}</span><i class="tg"></i></div>`).join("")}</div>` + btn("Allow");
    case "qr": return `<div class="sc-qr">${qrSvg()}</div><span class="sc-cap">Show to the verifier</span>`;
    case "list": return `<div class="sc-list">${(arr as string[]).map((l) => `<div><span>${l}</span><em>›</em></div>`).join("")}</div>`;
    case "alert": { const e = (arr.length ? arr : ["Alert", ""]) as string[]; return `<div class="sc-alert">${ico("alert", 26)}<b>${e[0]}</b><span>${e[1]}</span></div>` + btn("Review"); }
    case "shield": return big("shield") + `<span class="sc-cap">Protected by policy</span>`;
    case "palm": return big("palm") + `<span class="sc-cap">Hover your palm over the reader</span>`;
    case "key": return big("key") + `<span class="sc-cap">Secured in hardware</span>`;
    case "card": return `<div class="sc-vcard"><span>SAVIS · Virtual Card</span><b>NGUYEN VAN A</b><span>Valid · 2029</span></div>` + btn("Add to wallet");
    case "wallet": return `<div class="sc-vcard"><span>Balance</span><b>12,480,000</b><span>•••• 1123</span></div><div class="sc-list"><div><span>National ID</span><em>›</em></div><div><span>Driving licence</span><em>›</em></div></div>`;
    case "login": return `<label class="sc-lbl">Username<i></i></label>` + btn("Continue") + `<span class="sc-cap">No password needed</span>`;
    case "push": return `<div class="sc-push">${ico("bell", 20)}<div><b>Approval request</b><span>Tap to review</span></div></div>`;
    case "cart": return `<div class="sc-kv"><div><span>Laptop</span><b>2,450,000</b></div><div><span>Card</span><b>Token •••• 4821</b></div></div>` + btn("Pay");
    case "chart": return `<div class="sc-heat">${Array.from({ length: 20 }, (_, i) => `<i style="opacity:${[0.25, 0.5, 0.9, 0.4, 0.7][(i * 3) % 5]}"></i>`).join("")}</div><span class="sc-cap">Risk by system</span>`;
    case "dash": return `<div class="sc-bars">${[40, 70, 55, 90, 65, 80].map((h) => `<i style="height:${h}%"></i>`).join("")}</div><div class="sc-list"><div><span>Healthy</span><em style="color:#00A86B">●</em></div><div><span>Warnings</span><em style="color:#A85F00">2</em></div></div>`;
    default: return "";
  }
}
