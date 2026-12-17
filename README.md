# Piyasa Takip

Altın (gram, çeyrek, yarım, tam), döviz ve BIST hisselerini gösteren, kişisel takip listesi ve günlük/haftalık grafikleri olan herkese açık site. Vercel'de çalışır: `index.html` sayfa, `api/` klasörü sunucu fonksiyonları.

## Veri kaynakları

| Veri | Kaynak | Gecikme | Ücret |
|---|---|---|---|
| Altın ve döviz alış/satış | [oanor Turkey Market API](https://www.oanor.com/api/turkey-api) | Anlık akış; sunucu 2 dk önbellekler | Ücretsiz: toplam 50 istek. Starter €8/ay: 75.000 istek/ay |
| BIST hisseleri | [oanor Borsa Istanbul API](https://www.oanor.com/api/borsaistanbul-api) | Gün sonu: son işlem gününün kapanışı | Ücretsiz: toplam 50 istek. Starter €22,40/ay: 320.000 istek/ay |
| Grafikler, haftalık değişim | [Frankfurter](https://frankfurter.dev) | Günlük referans kur | Ücretsiz, anahtarsız |

Önbellek ayarlarıyla (altın+döviz 2 dk, hisse 30 dk, grafik 1 saat) aylık kullanım ziyaretçi sayısından bağımsız olarak yaklaşık şöyledir: altın+döviz ~43.000 istek, varsayılan 8 hisse ~12.000 istek. İki Starter plan yeter.

**Dikkat:**
- Borsa İstanbul verisini herkese açık yayınlamak Borsa İstanbul lisans kurallarına tabidir. oanor'un şartlarını ve gerekiyorsa lisanslı bir veri dağıtıcısını kontrol et.
- oanor BIST API'sinde endeks (BIST 100 vb.) ve gün içi fiyat yok.
- Anahtar girilmediğinde site, sayfanın üstünde sarı bantla belirtilen **örnek veri** gösterir. Bu veri referans kurlardan hesaplanır, kuyumcu ve borsa fiyatı değildir.

## Canlı veriye geçiş

1. oanor.com'da hesap aç, **Turkey Market API** ve **Borsa Istanbul API** için plan seç, API anahtarını al.
2. Vercel'de proje → Settings → Environment Variables → `OANOR_KEY` = anahtarın.
3. Deployments → son deploy → Redeploy.

## Yerelde çalıştırma

```
npm i -g vercel
vercel dev
```
