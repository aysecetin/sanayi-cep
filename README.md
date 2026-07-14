# Sanayi Cep

Sanayideki oto yedek parça satan küçük dükkanları, parça arayan müşterilerle buluşturan modern bir MVP/prototip web uygulaması.

Bu proje ilk aşamada tam ticari yazılım değil; fikri yatırımcıya, parçacılara ve potansiyel kullanıcılara göstermek için hazırlanmış gezilebilir bir demo prototiptir.

## Proje Fikri

Parça arayan müşteri tek tek dükkan gezmeden aradığı parçayı web üzerinden arayabilir. Parçacılar ise kendi dükkan profillerini, öne çıkan parçalarını ve ihtiyaç duydukları yönetim modüllerini dijital ortamda kullanabilir.

Platform sadece "stok programı" gibi konumlanmaz. Küçük parçacılar için:

- Dijital vitrin
- Stok takibi
- Depo/raf takibi
- Cari hesap takibi
- Gelen müşteri talebi yönetimi

gibi modülleri ihtiyaca göre sunar.

## Öne Çıkan Özellikler

- Parça arama ve filtreleme 
- Parça detay sayfası
- Parçacı profil/dijital vitrin sayfası
- Parçacı paneli
- Stok yönetimi
- Depo/raf yönetimi
- Cari hesap yönetimi
- Gelen talepler ekranı
- Admin demo ekranı
- Light/Dark mode
- Mock data ile çalışan demo akışları
- Kalıcı JSON veri deposuyla çalışan demo API
- Mal kabul ve alış kaydı oluşturma
- Parti bazlı stok takibi
- FIFO maliyet yönetimi
- Perakende kasa satış ekranı
- Nakit, kart ve karma ödeme
- Satış geçmişi ve satış iptali
- Stok hareket kayıtları
- Demo WhatsApp bağlantıları  

## Modüler Paket Mantığı

Her parçacı tüm sistemi almak zorunda değildir. İhtiyacına göre modül seçebilir.

### 👀 Vitrin Paketi

Web sitesi olmayan dükkanlar için dijital profil, WhatsApp talebi ve öne çıkan parça vitrini.

### 📝 Cari Takip Paketi

Stok ihtiyacı olmayan ama müşteri, servis veya esnaf hesabı takip eden işletmeler için borç/alacak ekranı.

### 📦 Stok + Depo Paketi

Parça adedi, düşük stok uyarısı, depo, raf ve kutu konumu takip etmek isteyen dükkanlar için.

### 🎯 Tam Yönetim Paketi

Dijital vitrin, stok, depo, cari, talep yönetimi ve panel istatistiklerini birlikte sunan kapsamlı demo paket.

## Sayfalar

- Ana Sayfa
- Parça Arama
- Parça Detay
- Parçacı Profil
- Parçacı Paneli
- Stoklarım
- Mal Kabul
- Stok Partileri
- Perakende Satış
- Satış Geçmişi
- Stok Hareketleri
- Depolarım
- Cari Hesaplar
- Gelen Talepler
- Parçacı Olarak Katıl
- Admin Demo

## Kullanılan Teknolojiler

- React
- Vite
- TypeScript
- Tailwind CSS
- React Router
- Lucide React Icons
- Node.js HTTP API
- Kalıcı JSON veri deposu

## Yeni İşletme Modülleri

### Mal Kabul

Tedarikçi, depo, alış tarihi ve belge numarasıyla alış kaydı oluşturulur. Ürünler barkod, OEM kodu veya ürün koduyla bulunabilir. Ürün bulunamazsa aynı ekrandan hızlı ürün oluşturma yapılır.

Her alış ayrı stok partisi olarak kaydedilir. Aynı ürün daha önce farklı fiyattan alınmış olsa bile yeni alış eski partiyle birleştirilmez.

### Stok ve Partiler

Stok ekranında ürün bazında toplam stok gösterilir. Satır açıldığında alış partileri, kalan miktar, alış fiyatı, lot numarası ve belge numarası görülebilir.

### FIFO Satış

Perakende satış tamamlandığında ürünler en eski stok partisinden düşülür. Bir satış birden fazla partiyi kullanabilir. Kullanılan parti miktarları satış detaylarında saklanır.

Örnek:

- İlk partiden 3 adet, alış fiyatı 50 TL
- İkinci partiden 2 adet, alış fiyatı 65 TL
- Toplam satış maliyeti: 280 TL

### Ödeme ve Satış Geçmişi

Kasa ekranında nakit, kart ve nakit + kart ödeme desteklenir. Nakit ödemede verilen tutar ve para üstü otomatik hesaplanır.

Satış listesinde satış numarası, tarih, ödeme tipi, toplam tutar, maliyet, brüt kâr ve durum bilgileri görüntülenir. Satış iptal edilirse stok kullanılan partilere geri eklenir ve ters stok hareketi oluşturulur.

## Kurulum

Projeyi çalıştırmak için:

```bash
npm install
npm run server
```

Ayrı bir terminalde frontend'i başlatın:

```bash
npm run dev
```

Terminalde görünen yerel adresi tarayıcıda açın. Genellikle:

```bash
http://127.0.0.1:5173/
```

Eğer 5173 doluysa Vite farklı bir port verebilir. Örneğin:

```bash
http://127.0.0.1:5174/
```

## Komutlar

API sunucusu:

```bash
npm run server
```

Geliştirme sunucusu:

```bash
npm run dev
```

API ve frontend'i birlikte başlatma:

```bash
npm run dev:full
```

Testler:

```bash
npm test
```

Production build:

```bash
npm run build
```

Build önizleme:

```bash
npm run preview
```

## GitHub'a Güncelleme Gönderme

Değişiklik yaptıktan sonra:

```bash
git add .
git commit -m "Güncelleme"
git push
```

Vercel bağlıysa `git push` sonrası canlı site otomatik güncellenir.

## Demo Notları

- Gerçek ödeme sistemi yoktur.
- Gerçek kullanıcı girişi yoktur.
- Demo API `server/index.js` dosyasında çalışır.
- İşletme modülleri `server/data/database.json` dosyasındaki kalıcı verilerle çalışır.
- Vitrin sayfalarının bazıları hâlâ `src/data/mockData.ts` dosyasındaki demo verileri kullanır.
- WhatsApp bağlantıları demo link formatındadır.
- POS cihazı entegrasyonu yoktur; kart ödeme yalnızca ödeme tipi olarak kaydedilir.

## API Uçları

- `GET /api/bootstrap`
- `GET /api/inventory`
- `GET /api/stock-movements`
- `POST /api/purchase-receipts`
- `POST /api/sales`
- `GET /api/sales`
- `GET /api/sales/:id`
- `POST /api/sales/:id/cancel`

## Kalıcı Veri

Demo verileri şu dosyada saklanır:

```bash
server/data/database.json
```

Bu prototipte dış veritabanı paketi kullanılmadan kalıcı JSON veri deposu tercih edilmiştir. API katmanı ayrı tutulduğu için ileride SQLite, PostgreSQL veya başka bir veritabanına taşınabilir.

## Test Edilen Senaryolar

- Birden fazla partiden FIFO ile satış yapılması
- Stoktan fazla satışın engellenmesi
- Nakit ödemede yetersiz verilen tutarın engellenmesi

## Sunum İçin Kısa Açıklama

Sanayi Cep, küçük oto parçacılarını dijital vitrine taşıyan ve ihtiyaç halinde stok, depo ve cari modülleriyle destekleyen bir MVP prototiptir. Müşteri parça arar, uygun parçacıyı görür ve WhatsApp ya da telefonla hızlıca iletişime geçer. Parçacı ise sadece ihtiyacı olan modülleri kullanarak dijitalleşmeye düşük eforla başlayabilir.
