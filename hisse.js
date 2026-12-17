// GET /api/hisse?k=THYAO
// BIST hissesi: son kapanış, günlük ve haftalık değişim.
// Kaynak: oanor Borsa Istanbul API. Gün sonu veridir: son tamamlanan işlem gününün kapanışı.
import { anahtar, oanor, gonder, hata, ornekHisse } from "./_lib/kaynak.js";

export default async function handler(req, res) {
  const k = String(req.query.k || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  if (!k) return hata(res, "Hisse kodu gerekli", 400);
  if (!anahtar()) return gonder(res, ornekHisse(k), 900);
  try {
    const d = await oanor(`/borsaistanbul-api/v1/history?hisse=${k}&days=10`);
    const h = (d.history || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!h.length) return hata(res, `${k} için veri yok`, 404);
    const son = h.at(-1), once = h.at(-2);
    const hafta = h.find((x) => (new Date(son.date) - new Date(x.date)) / 864e5 <= 7) || h[0];
    gonder(res, {
      kod: k,
      fiyat: son.close,
      gunluk: once ? ((son.close - once.close) / once.close) * 100 : null,
      haftalik: ((son.close - hafta.close) / hafta.close) * 100,
      tarih: son.date,
      ornek: false,
    }, 1800);
  } catch (e) {
    hata(res, `${k} alınamadı: ${e.message}`);
  }
}
