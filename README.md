# Sanayi Cep

[![CI](https://github.com/aysecetin/sanayi-cep/actions/workflows/ci.yml/badge.svg)](https://github.com/aysecetin/sanayi-cep/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**A marketplace and shop-management prototype for small auto spare-part shops.**
Customers search for a part online instead of walking from shop to shop; shop owners get a digital storefront and only the back-office modules they actually need.

**Live demo:** [otoparca-bul.vercel.app](https://otoparca-bul.vercel.app) · shop panel: [otoparca-bul.vercel.app/panel](https://otoparca-bul.vercel.app/panel) (sign in with the demo seller account). The demo data resets from time to time.

*[Türkçe açıklama aşağıda](#türkçe)*

> **Status: clickable prototype, not a commercial product.** No real payments or POS integration, demo sign-in only, and some storefront pages still use mock data ([details](#prototype-limits)).

![Sanayi Cep home page](public/sanayi-hero.png)

## Background

Built during my internship at Pro Yıldız Yazılım (2026). My supervisor ran the needs analysis by interviewing shop owners in the local industrial district; we went through the findings together, and I designed and built the prototype from them. It is a clickable MVP meant to put the idea in front of shop owners and investors, not a finished commercial product.

## What it does

**For customers**
- Search and filter parts, open a part's detail page, see which shop has it
- Shop profile pages with featured parts and a one-tap WhatsApp or phone contact

![Part search](assets/readme/parca-ara.jpg)

**For shop owners**: modular, so a shop pays only for what it uses

| Package | For | Modules |
| --- | --- | --- |
| Storefront | Shops with no website | Digital profile, featured parts, WhatsApp requests |
| Accounts | Shops that track customer credit, not stock | Receivables and payables |
| Stock + Warehouse | Shops that need to know what's on which shelf | Stock levels, low-stock alerts, warehouse/shelf/bin location |
| Full | Everything above | Plus incoming requests and dashboard stats |

![Shop owner dashboard](assets/readme/panel.jpg)

## The interesting part: batch stock and FIFO costing

Spare parts are bought at different prices over time, so a single "average cost" hides the real margin. Sanayi Cep keeps every purchase as its own batch:

![Stock by product with its purchase batches: 3 units bought at 50 TL and 10 at 65 TL](assets/readme/batches-open.jpg)

- **Goods receipt.** Each purchase (supplier, warehouse, date, document no.) creates a new stock batch, even for a product already in stock at another price. Products are found by barcode, OEM code or product code, or created on the spot.
- **FIFO sales.** A retail sale draws from the oldest batches first and can span several of them. The batches used are stored on the sale, so cost and gross profit are exact.
  *Example: 3 units from a batch bought at 50 TL plus 2 from one at 65 TL gives a cost of 280 TL.*
- **Checkout.** Cash, card or split payment; change is calculated for cash.
- **Cancellation.** Cancelling a sale returns the units to the exact batches they came from and writes a reverse stock movement, so the ledger stays auditable.

![Point-of-sale screen](assets/readme/panel-perakende-satis.jpg)

The logic lives in [`server/fifo.js`](server/fifo.js) and is covered by tests in [`server/fifo.test.js`](server/fifo.test.js): a multi-batch sale costs correctly, selling more than is in stock is rejected, and an underpaid cash sale is rejected.

## Tech

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Node.js HTTP API · Node test runner

The API keeps data in a JSON file (`server/data/database.json`) behind its own module, so it can move to SQLite or PostgreSQL without touching the frontend. The same request handler ([`server/app.js`](server/app.js)) runs as a local Node server and as a Vercel serverless function ([`api/handler.js`](api/handler.js)) for the live demo.

### API

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/bootstrap`, `/api/inventory`, `/api/stock-movements`, `/api/sales`, `/api/sales/:id` |
| `POST` | `/api/purchase-receipts`, `/api/sales`, `/api/sales/:id/cancel` |

## Run it locally

```bash
npm install
npm run dev:full   # API + frontend
npm test           # FIFO tests
```

The app opens at `http://127.0.0.1:5173/`.

## Prototype limits

No real payments or POS integration (card is recorded as a payment type only), demo sign-in only, WhatsApp links are in demo format, and some storefront pages still read from `src/data/mockData.ts`.

---

## Türkçe

# Sanayi Cep

**Küçük oto yedek parça dükkânları için pazar yeri ve dükkân yönetimi prototipi.**
Müşteri parçayı dükkân dükkân dolaşmak yerine internetten arar; dükkân sahibi dijital bir vitrin ve yalnızca gerçekten ihtiyaç duyduğu arka ofis modüllerini alır.

**Canlı demo:** [otoparca-bul.vercel.app](https://otoparca-bul.vercel.app) · dükkân paneli: [otoparca-bul.vercel.app/panel](https://otoparca-bul.vercel.app/panel) (demo parçacı hesabıyla giriş yapın). Demo verileri zaman zaman sıfırlanır.

> **Durum: tıklanabilir prototip, ticari ürün değil.** Gerçek ödeme veya POS entegrasyonu yok, giriş yalnızca demo, bazı vitrin sayfaları hâlâ sahte veri kullanıyor ([ayrıntılar](#prototip-sınırları)).

### Arka plan

Pro Yıldız Yazılım'daki stajımda geliştirdim (2026). İhtiyaç analizini sanayi sitesindeki dükkân sahipleriyle görüşerek amirim yaptı; bulguları birlikte değerlendirdik, prototipi bu bulgulardan yola çıkarak ben tasarlayıp geliştirdim. Fikri dükkân sahiplerine ve yatırımcılara göstermek için hazırlanmış tıklanabilir bir MVP; bitmiş ticari bir ürün değil.

### Neler yapıyor

**Müşteri için**
- Parça arama ve filtreleme, parça detay sayfası, parçanın hangi dükkânda olduğu
- Öne çıkan parçaların olduğu dükkân profili, tek dokunuşla WhatsApp veya telefonla iletişim

**Dükkân sahibi için:** modüler yapı, dükkân yalnızca kullandığı modülün ücretini öder

| Paket | Kimin için | Modüller |
| --- | --- | --- |
| Vitrin | Web sitesi olmayan dükkânlar | Dijital profil, öne çıkan parçalar, WhatsApp talepleri |
| Cari | Stok değil, veresiye takibi yapan dükkânlar | Alacak ve borç takibi |
| Stok + Depo | Hangi parçanın hangi rafta olduğunu bilmesi gerekenler | Stok miktarı, düşük stok uyarısı, depo/raf/kutu konumu |
| Tam | Hepsi | Ek olarak gelen talepler ve panel istatistikleri |

### Asıl önemli kısım: parti bazlı stok ve FIFO maliyet

Yedek parçalar zaman içinde farklı fiyatlardan alınır; tek bir "ortalama maliyet" gerçek kârı gizler. Sanayi Cep her alışı ayrı bir parti olarak tutar:

- **Mal kabul.** Her alış (tedarikçi, depo, tarih, belge no) yeni bir stok partisi oluşturur; ürün başka fiyattan zaten stokta olsa bile. Ürün barkod, OEM kodu veya ürün koduyla bulunur ya da o anda oluşturulur.
- **FIFO satış.** Perakende satış önce en eski partiden düşer ve birden fazla partiye yayılabilir. Kullanılan partiler satışa kaydedildiği için maliyet ve brüt kâr kesin hesaplanır.
  *Örnek: 50 TL'den alınmış partiden 3 adet ve 65 TL'den alınmış partiden 2 adet satılırsa maliyet 280 TL olur.*
- **Ödeme.** Nakit, kart veya bölünmüş ödeme; nakitte para üstü hesaplanır.
- **İptal.** Satış iptal edilince adetler tam olarak geldikleri partilere geri döner ve ters yönde bir stok hareketi yazılır, böylece kayıtlar denetlenebilir kalır.

Bu mantık [`server/fifo.js`](server/fifo.js) dosyasında ve [`server/fifo.test.js`](server/fifo.test.js) testleriyle doğrulanıyor: birden fazla partiye yayılan satış doğru maliyetlenir, stoktan fazla satış reddedilir, eksik ödenen nakit satış reddedilir.

### Teknolojiler

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Node.js HTTP API · Node test runner

API verileri kendi modülünün arkasında bir JSON dosyasında (`server/data/database.json`) tutuyor; bu sayede ön yüze dokunmadan SQLite veya PostgreSQL'e geçilebilir. Aynı istek işleyici ([`server/app.js`](server/app.js)) hem yerelde Node sunucusu olarak hem de canlı demoda Vercel serverless fonksiyonu ([`api/handler.js`](api/handler.js)) olarak çalışıyor.

### Yerelde çalıştırma

```bash
npm install
npm run dev:full   # API + ön yüz
npm test           # FIFO testleri
```

Uygulama `http://127.0.0.1:5173/` adresinde açılır.

### Prototip sınırları

Gerçek ödeme veya POS entegrasyonu yok (kart yalnızca ödeme türü olarak kaydediliyor), giriş demo amaçlı, WhatsApp linkleri demo biçiminde ve bazı vitrin sayfaları hâlâ `src/data/mockData.ts` dosyasından okuyor.
