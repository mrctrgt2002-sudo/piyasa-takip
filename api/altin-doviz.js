// GET /api/altin-doviz
// Altın (gram, çeyrek, yarım, tam, has, ons) ve döviz fiyatları + günlük/haftalık değişim.
// Fiyatlar: oanor Turkey Market API (serbest piyasa). Haftalık değişim: Frankfurter (ücretsiz referans kurlar).
import { anahtar, oanor, doviSeri, degisim, gonder, hata } from "./_lib/kaynak.js";

const ALTIN = [
  ["GRA", "Gram altın", /gram/i],
  ["CEYREKALTIN", "Çeyrek altın", /çeyrek|ceyrek/i],
  ["YARIMALTIN", "Yarım altın", /yarım|yarim/i],
  ["TAMALTIN", "Tam altın", /^tam/i],
  ["HAS", "Has altın", /has/i],
  ["ONS", "Ons altın ($)", /ons/i],
];
const DOVIZ = ["USD", "EUR", "GBP", "CHF", "SAR", "JPY", "RUB", "AED", "CNY", "AZN"];
const AD = { USD: "ABD doları", EUR: "Euro", GBP: "İngiliz sterlini", CHF: "İsviçre frangı", SAR: "Suudi riyali", JPY: "Japon yeni", RUB: "Rus rublesi", AED: "BAE dirhemi", CNY: "Çin yuanı", AZN: "Azerbaycan manatı" };
const num = (v) => (v === null || v === undefined || v === "" ? null : Number(String(v).replace(",", ".")));

export default async function handler(req, res) {
  try {
    const seri = await doviSeri([...DOVIZ.filter((k) => k !== "AZN"), "XAU"], 10).catch(() => ({}));
    const haftalik = (k) => degisim(seri[k], 7);
    const gunluk = (k) => degisim(seri[k], 1);

    if (!anahtar()) {
      // Örnek veri: gerçek referans kurlarından türetilir, ama serbest piyasa (kuyumcu/döviz bürosu) fiyatı değildir.
      const son = (k) => seri[k]?.at(-1)?.[1];
      const g = son("XAU") || 6000, usd = son("USD") || 51;
      const has = { GRA: 0.995, CEYREKALTIN: 1.6038, YARIMALTIN: 3.2076, TAMALTIN: 6.4152, HAS: 1 };
      return gonder(res, {
        ornek: true,
        guncelleme: seri.USD?.at(-1)?.[0] || null,
        altin: ALTIN.map(([kod, ad]) => kod === "ONS"
          ? { kod, ad, alis: null, satis: (g * 31.1034768) / usd, gunluk: gunluk("XAU"), haftalik: haftalik("XAU") }
          : { kod, ad, alis: g * has[kod] * 0.99, satis: g * has[kod], gunluk: gunluk("XAU"), haftalik: haftalik("XAU") }),
        doviz: DOVIZ.filter((k) => son(k)).map((k) => ({ kod: k, ad: AD[k], alis: null, satis: son(k), gunluk: gunluk(k), haftalik: haftalik(k) })),
        kaynak: "Örnek veri: Frankfurter referans kurlarından hesaplandı",
      }, 300);
    }

    const [altin, doviz] = await Promise.all([oanor("/turkey-api/v1/gold"), oanor("/turkey-api/v1/currencies")]);
    const altinlar = ALTIN.map(([kod, ad, re]) => {
      const x = altin.gold.find((a) => a.code === kod) || altin.gold.find((a) => re.test(a.name || ""));
      if (!x) return null;
      return { kod, ad, alis: num(x.buying) || null, satis: num(x.selling) || num(x.quote), gunluk: num(x.change_pct), haftalik: haftalik("XAU") };
    }).filter(Boolean);
    const dovizler = DOVIZ.map((k) => {
      const x = doviz.currencies.find((c) => c.code === k);
      if (!x) return null;
      return { kod: k, ad: AD[k], alis: num(x.buying) || null, satis: num(x.selling) || num(x.quote), gunluk: num(x.change_pct), haftalik: haftalik(k) };
    }).filter(Boolean);

    gonder(res, {
      ornek: false,
      guncelleme: altin.updated || doviz.updated,
      altin: altinlar,
      doviz: dovizler,
      kaynak: "Fiyatlar: oanor Turkey Market API · Haftalık değişim: Frankfurter",
    }, 120);
  } catch (e) {
    hata(res, "Altın ve döviz verisi alınamadı: " + e.message);
  }
}
