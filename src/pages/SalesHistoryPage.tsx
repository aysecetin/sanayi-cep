import { RotateCcw, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import { api } from "../services/api";
import { SaleRecord } from "../types";
import { formatPrice } from "../utils/format";

export default function SalesHistoryPage() {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [query, setQuery] = useState("");
  const [paymentType, setPaymentType] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<SaleRecord | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => sales.filter((sale) => {
    const searchable = `${sale.saleNumber} ${sale.items?.map((item) => item.productName).join(" ")}`.toLocaleLowerCase("tr-TR");
    return searchable.includes(query.toLocaleLowerCase("tr-TR"))
      && (!paymentType || sale.paymentType === paymentType)
      && (!status || sale.status === status);
  }), [paymentType, query, sales, status]);

  async function load() {
    try {
      setSales(await api.sales());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Satışlar alınamadı.");
    }
  }

  async function cancelSale(sale: SaleRecord) {
    const reason = window.prompt("İptal açıklaması yazın");
    if (!reason) return;
    try {
      await api.cancelSale(sale.id, reason);
      setMessage("Satış iptal edildi ve stoklar kullanılan partilere geri eklendi.");
      setSelected(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Satış iptal edilemedi.");
    }
  }

  return (
    <DashboardShell>
      <div className="mb-6">
        <span className="eyebrow-dark">Raporlama</span>
        <h1 className="mt-2 text-3xl font-extrabold">Satış Geçmişi</h1>
        <p className="mt-2 text-sm text-slate-600">Satış maliyeti, brüt kâr, ödeme tipi ve iptal/iade altyapısı bu ekranda takip edilir.</p>
      </div>

      {message && <div className="mb-4 rounded-lg bg-green-50 p-4 font-bold text-green-700">{message}</div>}
      {error && <div className="mb-4 rounded-lg bg-red-50 p-4 font-bold text-red-700">{error}</div>}

      <div className="mb-4 grid gap-3 rounded-lg border border-line bg-white p-4 shadow-sm md:grid-cols-[1fr_200px_180px]">
        <label className="field mb-0"><span>Satış / ürün ara</span><div className="input-with-icon"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="SAT-2026, far, tampon..." /></div></label>
        <label className="field mb-0"><span>Ödeme türü</span><select value={paymentType} onChange={(event) => setPaymentType(event.target.value)}><option value="">Tümü</option><option>Nakit</option><option>Kart</option><option>Nakit + Kart</option></select></label>
        <label className="field mb-0"><span>Durum</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Tümü</option><option>Tamamlandı</option><option>İptal</option></select></label>
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="data-table min-w-[1060px]">
            <thead>
              <tr><th>Satış no</th><th>Tarih</th><th>Ürün sayısı</th><th>Toplam adet</th><th>Ödeme</th><th>Tutar</th><th>Maliyet</th><th>Brüt kâr</th><th>Durum</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map((sale) => (
                <tr key={sale.id}>
                  <td className="font-bold">{sale.saleNumber}</td>
                  <td>{new Date(sale.saleDate).toLocaleString("tr-TR")}</td>
                  <td>{sale.items?.length ?? 0}</td>
                  <td>{sale.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0}</td>
                  <td>{sale.paymentType}</td>
                  <td>{formatPrice(sale.grandTotal)}</td>
                  <td>{formatPrice(sale.totalCost)}</td>
                  <td className={sale.grossProfit < 0 ? "font-extrabold text-red-600" : "font-extrabold text-green-700"}>{formatPrice(sale.grossProfit)}</td>
                  <td><span className={`badge ${sale.status === "İptal" ? "badge-slate" : "badge-green"}`}>{sale.status}</span></td>
                  <td><button className="btn btn-secondary btn-sm" type="button" onClick={() => setSelected(sale)}>Detay</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="modal-backdrop">
          <div className="modal max-w-4xl">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <h2 className="text-2xl font-extrabold">{selected.saleNumber}</h2>
                <p className="text-sm text-slate-500">{new Date(selected.saleDate).toLocaleString("tr-TR")}</p>
              </div>
              <button className="btn btn-secondary" type="button" onClick={() => setSelected(null)}>Kapat</button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-4">
              <div className="info-box"><span>Toplam</span><strong>{formatPrice(selected.grandTotal)}</strong></div>
              <div className="info-box"><span>Maliyet</span><strong>{formatPrice(selected.totalCost)}</strong></div>
              <div className="info-box"><span>Kâr</span><strong>{formatPrice(selected.grossProfit)}</strong></div>
              <div className="info-box"><span>Ödeme</span><strong>{selected.paymentType}</strong></div>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="data-table min-w-[760px]">
                <thead><tr><th>Ürün</th><th>Barkod</th><th>Adet</th><th>Satış</th><th>Maliyet</th><th>Kâr</th></tr></thead>
                <tbody>
                  {selected.items?.map((item) => (
                    <tr key={item.id}>
                      <td className="font-bold">{item.productName}</td>
                      <td>{item.barcode}</td>
                      <td>{item.quantity}</td>
                      <td>{formatPrice(item.lineTotal)}</td>
                      <td>{formatPrice(item.lineCost)}</td>
                      <td>{formatPrice(item.lineProfit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {selected.status !== "İptal" && (
              <button className="btn btn-secondary mt-5" type="button" onClick={() => cancelSale(selected)}><RotateCcw size={18} /> Satışı iptal et</button>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
