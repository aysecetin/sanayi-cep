import { CheckCircle2, Send } from "lucide-react";
import { FormEvent, useState } from "react";

const promises = [
  "Program kullanmak zorunda değilsiniz.",
  "Sadece vitrin, sadece cari veya sadece stok/depo seçebilirsiniz.",
  "Müşteriler size WhatsApp üzerinden ulaşabilir.",
  "İlk ay pilot kullanım modül bazlı ücretsiz olabilir.",
];

export default function JoinPage() {
  const [submitted, setSubmitted] = useState<null | {
    shopName: string;
    ownerName: string;
    serviceNeed: string;
  }>(null);

  function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const application = {
      id: `basvuru-${Date.now()}`,
      shopName: String(form.get("shopName") || ""),
      ownerName: String(form.get("ownerName") || ""),
      phone: String(form.get("phone") || ""),
      location: String(form.get("location") || ""),
      partGroups: String(form.get("partGroups") || ""),
      serviceNeed: String(form.get("serviceNeed") || ""),
      usesSoftware: String(form.get("usesSoftware") || ""),
      showStock: String(form.get("showStock") || ""),
      hasCari: String(form.get("hasCari") || ""),
      needsWarehouse: String(form.get("needsWarehouse") || ""),
      status: "Bekliyor",
      createdAt: new Date().toISOString(),
    };

    const previous = JSON.parse(localStorage.getItem("otoparca-demo-applications") || "[]");
    localStorage.setItem("otoparca-demo-applications", JSON.stringify([application, ...previous]));
    setSubmitted({
      shopName: application.shopName,
      ownerName: application.ownerName,
      serviceNeed: application.serviceNeed,
    });
    event.currentTarget.reset();
  }

  return (
    <section className="section">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <span className="eyebrow-dark">Parçacı olarak katıl</span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Dükkanına gereken modülü seç, dijitalleşmeye küçük başla</h1>
          <p className="mt-4 leading-8 text-slate-600">
            Sanayi Cep; vitrin, stok, depo ve cari hizmetlerini parça parça kullanabileceğiniz sade bir parçacı yönetim prototipidir.
          </p>
          <div className="mt-8 grid gap-3">
            {promises.map((item) => (
              <div className="flex gap-3 rounded-lg border border-line bg-white p-4 shadow-sm" key={item}>
                <CheckCircle2 className="shrink-0 text-mint" />
                <p className="font-bold">{item}</p>
              </div>
            ))}
          </div>
        </div>
        <form className="card" onSubmit={submitApplication}>
          <h2 className="text-2xl font-extrabold">Pilot katılım formu</h2>
          {submitted && (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <p className="font-extrabold">Demo başvuru alındı.</p>
              <p className="mt-1">{submitted.shopName} için {submitted.serviceNeed.toLocaleLowerCase("tr-TR")} talebi kaydedildi. Yetkili: {submitted.ownerName}</p>
            </div>
          )}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="field"><span>Dükkan adı</span><input name="shopName" required placeholder="Örn. Denizli Oto Far" /></label>
            <label className="field"><span>Yetkili kişi</span><input name="ownerName" required placeholder="Ad soyad" /></label>
            <label className="field"><span>Telefon</span><input name="phone" required placeholder="+90 5xx xxx xx xx" /></label>
            <label className="field"><span>Şehir / ilçe</span><input name="location" required placeholder="Denizli / Merkezefendi" /></label>
            <label className="field sm:col-span-2"><span>Hangi parça gruplarında çalışıyorsunuz?</span><input name="partGroups" placeholder="Far, stop, tampon, mekanik, çıkma parça..." /></label>
            <label className="field sm:col-span-2">
              <span>Hangi hizmete ihtiyacınız var?</span>
              <select name="serviceNeed">
                <option>Sadece dijital vitrin</option>
                <option>Sadece cari hesap takibi</option>
                <option>Stok + depo yönetimi</option>
                <option>Vitrin + stok + depo + cari</option>
                <option>Kararsızım, görüşmek istiyorum</option>
              </select>
            </label>
            <label className="field"><span>Yazılım kullanıyor musunuz?</span><select name="usesSoftware"><option>Hayır</option><option>Evet</option></select></label>
            <label className="field"><span>Webde stok göstermek ister misiniz?</span><select name="showStock"><option>Kararsızım</option><option>Evet</option><option>Hayır</option></select></label>
            <label className="field"><span>Cari hesap tutuyor musunuz?</span><select name="hasCari"><option>Evet, defterde</option><option>Evet, programda</option><option>Hayır</option></select></label>
            <label className="field"><span>Depo/raf takibi gerekiyor mu?</span><select name="needsWarehouse"><option>Kararsızım</option><option>Evet</option><option>Hayır</option></select></label>
          </div>
          <button className="btn btn-primary mt-5 w-full" type="submit"><Send size={18} /> Demo başvuru gönder</button>
        </form>
      </div>
    </section>
  );
}
