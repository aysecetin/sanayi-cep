import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import { api } from "../services/api";
import { StockMovement } from "../types";

export default function StockMovementsPage() {
  const [items, setItems] = useState<StockMovement[]>([]);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.stockMovements().then(setItems).catch((err: Error) => setError(err.message));
  }, []);

  const types = [...new Set(items.map((item) => item.type))];
  const filtered = useMemo(() => items.filter((item) => {
    const searchable = `${item.productId} ${item.stockBatchId} ${item.description}`.toLocaleLowerCase("tr-TR");
    return searchable.includes(query.toLocaleLowerCase("tr-TR")) && (!type || item.type === type);
  }), [items, query, type]);

  return (
    <DashboardShell>
      <div className="mb-6">
        <span className="eyebrow-dark">Denetim izi</span>
        <h1 className="mt-2 text-3xl font-extrabold">Stok Hareketleri</h1>
        <p className="mt-2 text-sm text-slate-600">Stok değişiklikleri sessizce değiştirilmez; her düzeltme ayrı hareket olarak kayda geçer.</p>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 p-4 font-bold text-red-700">{error}</div>}

      <div className="mb-4 grid gap-3 rounded-lg border border-line bg-white p-4 shadow-sm md:grid-cols-[1fr_220px]">
        <label className="field mb-0"><span>Hareket ara</span><div className="input-with-icon"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ürün, parti veya açıklama" /></div></label>
        <label className="field mb-0"><span>Tür</span><select value={type} onChange={(event) => setType(event.target.value)}><option value="">Tümü</option>{types.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="data-table min-w-[980px]">
            <thead>
              <tr><th>Tarih</th><th>Tür</th><th>Ürün</th><th>Parti</th><th>Önceki</th><th>Değişen</th><th>Yeni</th><th>İlgili kayıt</th><th>Açıklama</th></tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.createdAt).toLocaleString("tr-TR")}</td>
                  <td><span className="badge badge-green">{item.type}</span></td>
                  <td>{item.productId}</td>
                  <td>{item.stockBatchId}</td>
                  <td>{item.previousQuantity}</td>
                  <td className={item.changeQuantity < 0 ? "font-extrabold text-red-600" : "font-extrabold text-green-700"}>{item.changeQuantity}</td>
                  <td>{item.newQuantity}</td>
                  <td>{item.relatedRecordType}</td>
                  <td>{item.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
