// Ortak yardımcılar: veri sağlayıcı çağrıları, örnek veri ve önbellek başlıkları.
// API anahtarı yalnızca sunucuda (Vercel ortam değişkeni OANOR_KEY) durur, tarayıcıya gitmez.

const OANOR = "https://api.oanor.com";
const FRANK = "https://api.frankfurter.dev/v2";
const ONS_GRAM = 31.1034768;

export const anahtar = () => process.env.OANOR_KEY || "";

export async function oanor(yol) {
  const r = await fetch(OANOR + yol, { headers: { "x-oanor-key": anahtar() } });
  if (!r.ok) throw new Error(`oanor ${r.status}`);
  const j = await r.json();
  if (j.success === false) throw new Error(j.message || "oanor hata");
  return j.data;
}

export async function frank(yol) {
  const r = await fetch(FRANK + yol);
  if (!r.ok) throw new Error(`frankfurter ${r.status}`);
  return r.json();
}

// Günlük seri (TL). Döviz için 1 birim = ? TL, XAU için gram altın TL.
export async function doviSeri(kodlar, gun) {
  const bas = tarih(-gun - 4);
  const q = [...new Set(["TRY", ...kodlar.filter((k) => k !== "USD")])].join(",");
  const satirlar = await frank(`/rates?from=${bas}&base=USD&quotes=${q}`);
  const gunler = {};
  for (const s of satirlar) (gunler[s.date] ||= {})[s.quote] = s.rate;
  const seri = {};
  for (const k of kodlar) seri[k] = [];
  for (const d of Object.keys(gunler).sort()) {
    const g = gunler[d], tl = g.TRY;
    if (!tl) continue;
    for (const k of kodlar) {
      if (k === "USD") seri[k].push([d, tl]);
      else if (k === "XAU" && g.XAU) seri[k].push([d, tl / g.XAU / ONS_GRAM]);
      else if (g[k]) seri[k].push([d, tl / g[k]]);
    }
  }
  return seri;
}

export function degisim(seri, geri) {
  if (!seri || seri.length < 2) return null;
  const son = seri[seri.length - 1][1];
  const hedef = new Date(seri[seri.length - 1][0]); hedef.setDate(hedef.getDate() - geri);
  let ref = seri[0][1];
  for (const [d, v] of seri) if (new Date(d) <= hedef) ref = v;
  return ((son - ref) / ref) * 100;
}

export function tarih(ofsetGun) {
  const d = new Date(); d.setDate(d.getDate() + ofsetGun);
  return d.toISOString().slice(0, 10);
}

export function gonder(res, veri, saniye) {
  res.setHeader("Cache-Control", `public, s-maxage=${saniye}, stale-while-revalidate=${saniye * 5}`);
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(200).send(JSON.stringify(veri));
}

export function hata(res, mesaj, kod = 502) {
  res.setHeader("Cache-Control", "no-store");
  res.status(kod).json({ hata: mesaj });
}

// Anahtar girilmemişken site boş kalmasın diye: açıkça "örnek" diye işaretlenen veri.
export function ornekHisse(k) {
  let t = 0; for (const c of k) t = (t * 31 + c.charCodeAt(0)) % 9973;
  const taban = 20 + (t % 380);
  return { kod: k, fiyat: taban, gunluk: ((t % 17) - 8) / 3, haftalik: ((t % 29) - 14) / 2.5, tarih: tarih(-1), ornek: true };
}
