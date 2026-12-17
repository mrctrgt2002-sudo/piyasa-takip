// GET /api/grafik?tur=doviz&k=USD&gun=30   (tur: doviz | altin | hisse)
// Döviz ve altın grafiği: Frankfurter günlük referans kurları (ücretsiz, anahtarsız).
// Hisse grafiği: oanor Borsa Istanbul API günlük kapanışları.
import { anahtar, oanor, doviSeri, gonder, hata, ornekHisse, tarih } from "./_lib/kaynak.js";

export default async function handler(req, res) {
  const tur = String(req.query.tur || "doviz");
  const k = String(req.query.k || "USD").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  const gun = Math.min(365, Math.max(7, parseInt(req.query.gun, 10) || 30));
  try {
    if (tur === "hisse") {
      if (!anahtar()) {
        const o = ornekHisse(k); let v = o.fiyat;
        const nokta = [];
        for (let i = gun; i >= 0; i--) { v *= 1 + Math.sin(i * 1.7 + k.length) * 0.012; nokta.push([tarih(-i), +v.toFixed(2)]); }
        return gonder(res, { kod: k, nokta, ornek: true, kaynak: "Örnek veri" }, 900);
      }
      const d = await oanor(`/borsaistanbul-api/v1/history?hisse=${k}&days=${gun}`);
      const nokta = (d.history || []).map((x) => [x.date, x.close]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
      return gonder(res, { kod: k, nokta, ornek: false, kaynak: "oanor Borsa Istanbul API (gün sonu)" }, 3600);
    }
    const kod = tur === "altin" ? "XAU" : k;
    const seri = await doviSeri([kod], gun);
    gonder(res, { kod, nokta: seri[kod] || [], ornek: false, kaynak: "Frankfurter günlük referans kurları" }, 3600);
  } catch (e) {
    hata(res, "Grafik verisi alınamadı: " + e.message);
  }
}
