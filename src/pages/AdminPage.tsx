import { Search, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Badge from "../components/Badge";
import { cariAccounts, parts, requests, sellers, warehouseItems } from "../data/mockData";
import { formatPrice } from "../utils/format";

interface DemoApplication {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  location: string;
  partGroups: string;
  serviceNeed: string;
  usesSoftware: string;
  showStock: string;
  hasCari: string;
  needsWarehouse: string;
  status: "Bekliyor" | "Onaylandı";
  createdAt: string;
  approvedAt?: string;
}

const applicationsKey = "otoparca-demo-applications";

export default function AdminPage() {
  const [query, setQuery] = useState("");
  const [applications, setApplications] = useState<DemoApplication[]>([]);
  const [message, setMessage] = useState("");
  const filteredSellers = useMemo(() => sellers.filter((seller) => seller.name.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR"))), [query]);
  const topSearches = ["Clio sol far", "Egea ön tampon", "Golf 7 debriyaj", "Astra sağ stop"];
  const openBalance = cariAccounts.reduce((total, account) => total + Math.max(account.debit - account.credit, 0), 0);
  const pendingApplications = applications.filter((application) => application.status !== "Onaylandı");
  const approvedApplications = applications.filter((application) => application.status === "Onaylandı");
  const totalSellers = sellers.length + approvedApplications.length;
  const filteredApprovedApplications = approvedApplications.filter((application) => application.shopName.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR")));

  useEffect(() => {
    setApplications(readApplications());
  }, []);

  function approveApplication(id: string) {
    const updated = applications.map((application) => (
      application.id === id
        ? { ...application, status: "Onaylandı" as const, approvedAt: new Date().toISOString() }
        : application
    ));
    localStorage.setItem(applicationsKey, JSON.stringify(updated));
    setApplications(updated);
    const approved = updated.find((application) => application.id === id);
    setMessage(`${approved?.shopName ?? "Başvuru"} onaylandı ve pilot parçacı listesine eklendi.`);
  }

  return (
    <section className="section">
      <div className="section-title text-left">
        <span className="eyebrow-dark">Admin demo</span>
        <h1>Platformun genel durumunu tek ekranda gör</h1>
      </div>
      {message && <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-700">{message}</div>}
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        <div className="stat-card">Toplam parçacı <strong>{totalSellers}</strong></div>
        <div className="stat-card">Toplam parça <strong>{parts.length}</strong></div>
        <div className="stat-card">Toplam müşteri talebi <strong>{requests.length}</strong></div>
        <div className="stat-card">Onay bekleyen <strong>{pendingApplications.length + sellers.filter((seller) => !seller.approved).length}</strong></div>
        <div className="stat-card">Cari bakiye <strong>{formatPrice(openBalance)}</strong></div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="card">
          <h2 className="text-xl font-extrabold">En çok aranan parçalar</h2>
          <div className="mt-4 grid gap-3">
            {topSearches.map((item, index) => (
              <div className="list-row" key={item}><span>{index + 1}. {item}</span><strong>{24 - index * 4} arama</strong></div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2 className="text-xl font-extrabold">En çok seçilen modüller</h2>
          <div className="mt-4 grid gap-3">
            {["Dijital Vitrin", "Cari Hesap", "Stok + Depo", "Talep Yönetimi"].map((module, index) => (
              <div className="list-row" key={module}><span>{module}</span><strong>{18 - index * 3} pilot</strong></div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="card">
          <h2 className="text-xl font-extrabold">Onay bekleyen parçacılar</h2>
          <div className="mt-4 grid gap-3">
            {pendingApplications.map((application) => (
              <div className="rounded-lg bg-slate-50 p-4" key={application.id}>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <p className="font-extrabold text-ink">{application.shopName}</p>
                    <p className="mt-1 text-sm text-slate-600">{application.ownerName} - {application.phone}</p>
                    <p className="mt-1 text-sm text-slate-500">{application.location} / {application.serviceNeed}</p>
                  </div>
                  <button className="btn btn-primary btn-sm" type="button" onClick={() => approveApplication(application.id)}>Onayla</button>
                </div>
              </div>
            ))}
            {sellers.filter((seller) => !seller.approved).map((seller) => (
              <div className="list-row" key={seller.id}><span>{seller.name}</span><button className="btn btn-secondary btn-sm" type="button">Onayla</button></div>
            ))}
            {!pendingApplications.length && !sellers.some((seller) => !seller.approved) && (
              <div className="empty-state">Onay bekleyen başvuru yok.</div>
            )}
          </div>
        </div>
        <div className="card">
          <h2 className="text-xl font-extrabold">Tahsilat bekleyen cariler</h2>
          <div className="mt-4 grid gap-3">
            {cariAccounts.filter((account) => account.status !== "Ödendi").slice(0, 3).map((account) => (
              <div className="list-row" key={account.id}><span>{account.customerName}</span><strong>{formatPrice(account.debit - account.credit)}</strong></div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 card">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-extrabold">Pilot parçacılar listesi</h2>
          <label className="input-with-icon max-w-sm"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Parçacı ara" /></label>
        </div>
        <div className="mt-5 grid gap-3">
          {filteredSellers.map((seller) => (
            <div className="list-row flex-wrap" key={seller.id}>
              <span className="flex items-center gap-3"><ShieldCheck className="text-mint" size={18} /> {seller.name}</span>
              <span className="flex flex-wrap gap-2">
                <Badge tone={seller.approved ? "green" : "orange"}>{seller.approved ? "Onaylı" : "Bekliyor"}</Badge>
                <Badge>{seller.package}</Badge>
              </span>
            </div>
          ))}
          {filteredApprovedApplications.map((application) => (
            <div className="list-row flex-wrap" key={application.id}>
              <span className="flex items-center gap-3"><ShieldCheck className="text-mint" size={18} /> {application.shopName}</span>
              <span className="flex flex-wrap gap-2">
                <Badge tone="green">Onaylı</Badge>
                <Badge>{application.serviceNeed}</Badge>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function readApplications(): DemoApplication[] {
  const parsed = JSON.parse(localStorage.getItem(applicationsKey) || "[]") as Array<Partial<DemoApplication>>;
  return parsed.map((application) => ({
    id: application.id ?? `basvuru-${Date.now()}`,
    shopName: application.shopName ?? "",
    ownerName: application.ownerName ?? "",
    phone: application.phone ?? "",
    location: application.location ?? "",
    partGroups: application.partGroups ?? "",
    serviceNeed: application.serviceNeed ?? "Kararsızım, görüşmek istiyorum",
    usesSoftware: application.usesSoftware ?? "",
    showStock: application.showStock ?? "",
    hasCari: application.hasCari ?? "",
    needsWarehouse: application.needsWarehouse ?? "",
    status: application.status ?? "Bekliyor",
    createdAt: application.createdAt ?? new Date().toISOString(),
    approvedAt: application.approvedAt,
  }));
}
