import { ChevronDown, ChevronRight, Download, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import { api } from "../services/api";
import { InventoryProduct } from "../types";
import { formatPrice } from "../utils/format";

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryProduct[]>([]);
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.inventory().then(setItems).catch((err: Error) => setError(err.message));
  }, []);

  const brands = [...new Set(items.map((item) => item.brand).filter(Boolean))];
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))];

  const filtered = useMemo(() => {
    const normalized = query.toLocaleLowerCase("tr-TR");
    return items.filter((item) => {
      const searchable = `${item.barcode} ${item.oemCode} ${item.productCode} ${item.name}`.toLocaleLowerCase("tr-TR");
      return searchable.includes(normalized)
        && (!brand || item.brand === brand)
        && (!category || item.category === category)
        && (!onlyLow || item.totalStock <= item.minimumStock)
        && (!onlyEmpty || item.totalStock <= 0);
    });
  }, [brand, category, items, onlyEmpty, onlyLow, query]);

  function exportCsv() {
    const header = ["Barkod", "OEM", "Ürün Kodu", "Ürün", "Marka", "Kategori", "Raf", "Toplam Stok", "Son Alış"];
    const rows = filtered.map((item) => [item.barcode, item.oemCode, item.productCode, item.name, item.brand, item.category, item.shelfLocation, item.totalStock, item.lastPurchasePrice]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "sanayi-cep-stok.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="eyebrow-dark">Stok ve partiler</span>
          <h1 className="mt-2 text-3xl font-extrabold">Ürün Bazlı Stok</h1>
          <p className="mt-2 text-sm text-slate-600">Toplam stok ürün bazında görünür; satırı açınca alış partileri ayrı ayrı listelenir.</p>
        </div>
        <button className="btn btn-secondary" type="button" onClick={exportCsv}><Download size={18} /> CSV dışa aktar</button>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 p-4 font-bold text-red-700">{error}</div>}

      <div className="mb-4 grid gap-3 rounded-lg border border-line bg-white p-4 shadow-sm lg:grid-cols-[1fr_180px_180px_auto_auto]">
        <label className="field mb-0"><span>Barkod / OEM / ürün ara</span><div className="input-with-icon"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="868..., 260605374R, Clio far" /></div></label>
        <label className="field mb-0"><span>Marka</span><select value={brand} onChange={(event) => setBrand(event.target.value)}><option value="">Tümü</option>{brands.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="field mb-0"><span>Kategori</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Tümü</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="flex items-center gap-2 text-sm font-bold text-slate-700"><input className="h-4 min-h-0 w-4" type="checkbox" checked={onlyLow} onChange={(event) => setOnlyLow(event.target.checked)} /> Azalan</label>
        <label className="flex items-center gap-2 text-sm font-bold text-slate-700"><input className="h-4 min-h-0 w-4" type="checkbox" checked={onlyEmpty} onChange={(event) => setOnlyEmpty(event.target.checked)} /> Biten</label>
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="data-table min-w-[1180px]">
            <thead>
              <tr><th></th><th>Ürün</th><th>Barkod</th><th>OEM</th><th>Kod</th><th>Marka</th><th>Kategori</th><th>Raf</th><th>Toplam</th><th>Rezerve</th><th>Kullanılabilir</th><th>Min.</th><th>Son alış</th><th>Durum</th></tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <>
                  <tr key={item.id}>
                    <td><button className="icon-button" type="button" onClick={() => setOpenId(openId === item.id ? null : item.id)}>{openId === item.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button></td>
                    <td className="font-bold">{item.name}</td>
                    <td>{item.barcode}</td>
                    <td>{item.oemCode}</td>
                    <td>{item.productCode}</td>
                    <td>{item.brand}</td>
                    <td>{item.category}</td>
                    <td>{item.shelfLocation}</td>
                    <td>{item.totalStock}</td>
                    <td>{item.reservedStock}</td>
                    <td>{item.availableStock}</td>
                    <td>{item.minimumStock}</td>
                    <td>{formatPrice(item.lastPurchasePrice)}</td>
                    <td><span className={`badge ${item.stockStatus === "Yeterli" ? "badge-green" : item.stockStatus === "Tükendi" ? "badge-slate" : "badge-orange"}`}>{item.stockStatus}</span></td>
                  </tr>
                  {openId === item.id && (
                    <tr>
                      <td colSpan={14} className="bg-slate-50">
                        <div className="grid gap-3 p-3 md:grid-cols-2 xl:grid-cols-3">
                          {item.batches.map((batch) => (
                            <div className="rounded-lg border border-line bg-white p-4" key={batch.id}>
                              <p className="font-extrabold">{batch.lotNumber}</p>
                              <p className="mt-1 text-sm text-slate-500">{batch.documentNo} - {batch.purchaseDate}</p>
                              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                                <span>İlk giriş: <strong>{batch.totalQuantity}</strong></span>
                                <span>Kalan: <strong>{batch.remainingQuantity}</strong></span>
                                <span>Alış: <strong>{formatPrice(batch.unitPurchasePrice)}</strong></span>
                                <span>Koli: <strong>{batch.boxCount} x {batch.unitsPerBox}</strong></span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
