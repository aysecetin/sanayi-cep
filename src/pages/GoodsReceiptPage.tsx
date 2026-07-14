import { ClipboardCheck, Copy, Plus, Save, Search, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import { api, BootstrapData, PurchaseReceiptPayload } from "../services/api";
import { formatPrice } from "../utils/format";

type ReceiptLine = PurchaseReceiptPayload["items"][number] & { id: string };

const emptyLine = (): ReceiptLine => ({
  id: String(Date.now() + Math.random()),
  barcode: "",
  oemCode: "",
  productCode: "",
  name: "",
  brand: "",
  vehicleBrand: "",
  vehicleModel: "",
  category: "",
  shelfLocation: "",
  boxCount: 1,
  unitsPerBox: 1,
  directQuantity: 0,
  unitPurchasePrice: 0,
  taxRate: 20,
  discountRate: 0,
  extraCost: 0,
});

export default function GoodsReceiptPage() {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [supplierId, setSupplierId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [documentNo, setDocumentNo] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [lines, setLines] = useState<ReceiptLine[]>([emptyLine()]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    api.bootstrap().then((result) => {
      setData(result);
      setSupplierId(result.suppliers[0]?.id ?? "");
      setWarehouseId(result.warehouses[0]?.id ?? "");
    }).catch((err: Error) => setError(err.message));
  }, []);

  const totals = useMemo(() => {
    return lines.reduce((summary, line) => {
      const quantity = getLineQuantity(line);
      const gross = quantity * Number(line.unitPurchasePrice || 0);
      const discounted = gross - gross * (Number(line.discountRate || 0) / 100);
      return {
        boxes: summary.boxes + Number(line.boxCount || 0),
        quantity: summary.quantity + quantity,
        amount: summary.amount + discounted + Number(line.extraCost || 0),
      };
    }, { boxes: 0, quantity: 0, amount: 0 });
  }, [lines]);

  const duplicates = useMemo(() => {
    const keys = lines.map((line) => line.barcode || line.oemCode || line.productCode || line.name).filter(Boolean);
    return keys.filter((key, index) => keys.indexOf(key) !== index);
  }, [lines]);

  function updateLine(id: string, patch: Partial<ReceiptLine>) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, ...patch } : line));
  }

  function fillFromCode(id: string, code: string) {
    const product = data?.inventory.find((item) => [item.barcode, item.oemCode, item.productCode].includes(code));
    if (!product) return;
    updateLine(id, {
      productId: product.id,
      barcode: product.barcode,
      oemCode: product.oemCode,
      productCode: product.productCode,
      name: product.name,
      brand: product.brand,
      vehicleBrand: product.vehicleBrand,
      vehicleModel: product.vehicleModel,
      category: product.category,
      shelfLocation: product.shelfLocation,
      unitPurchasePrice: product.lastPurchasePrice,
      taxRate: product.taxRate,
    });
  }

  function validate() {
    if (!supplierId || !warehouseId || !documentNo) return "Tedarikçi, depo ve belge numarası zorunludur.";
    if (duplicates.length) return "Aynı ürün birden fazla satırda görünüyor. Lütfen kontrol edin.";
    const invalid = lines.some((line) => getLineQuantity(line) <= 0 || Number(line.unitPurchasePrice) <= 0);
    if (invalid) return "Adet ve alış fiyatı sıfırdan büyük olmalıdır.";
    return "";
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }
    setError("");
    setConfirmOpen(true);
  }

  async function save() {
    try {
      setMessage("");
      await api.createPurchaseReceipt({
        supplierId,
        warehouseId,
        documentNo,
        purchaseDate,
        description,
        items: lines,
      });
      setMessage("Mal kabul kaydı oluşturuldu ve stok partileri ayrı ayrı işlendi.");
      setConfirmOpen(false);
      setDocumentNo("");
      setDescription("");
      setLines([emptyLine()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kayıt tamamlanamadı.");
    }
  }

  return (
    <DashboardShell>
      <div className="mb-6">
        <span className="eyebrow-dark">Mal kabul</span>
        <h1 className="mt-2 text-3xl font-extrabold">Alış ve Stok Parti Girişi</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">Her alış ayrı parti olarak kaydedilir. Eski alış fiyatıyla birleştirilmez; satışta FIFO maliyeti bu partilerden hesaplanır.</p>
      </div>

      {message && <div className="mb-4 rounded-lg bg-green-50 p-4 font-bold text-green-700">{message}</div>}
      {error && <div className="mb-4 rounded-lg bg-red-50 p-4 font-bold text-red-700">{error}</div>}

      <form onSubmit={submit} className="grid gap-5">
        <section className="card grid gap-4 md:grid-cols-4">
          <label className="field"><span>Tedarikçi</span><select value={supplierId} onChange={(event) => setSupplierId(event.target.value)}>{data?.suppliers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className="field"><span>Depo</span><select value={warehouseId} onChange={(event) => setWarehouseId(event.target.value)}>{data?.warehouses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className="field"><span>Alış tarihi</span><input type="date" value={purchaseDate} onChange={(event) => setPurchaseDate(event.target.value)} /></label>
          <label className="field"><span>İrsaliye / fatura no</span><input value={documentNo} onChange={(event) => setDocumentNo(event.target.value)} placeholder="IRS-2026-004" /></label>
          <label className="field md:col-span-4"><span>Açıklama</span><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Tedarikçi notu, kargo bilgisi..." /></label>
        </section>

        <section className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-extrabold">Ürün Satırları</h2>
              <p className="text-sm text-slate-500">Barkod/OEM girince kayıtlı ürün bilgileri otomatik dolar.</p>
            </div>
            <button className="btn btn-primary" type="button" onClick={() => setLines((current) => [...current, emptyLine()])}><Plus size={18} /> Satır ekle</button>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table min-w-[1320px]">
              <thead>
                <tr><th>Barkod / OEM</th><th>Ürün</th><th>Marka</th><th>Araç</th><th>Kategori / Raf</th><th>Koli</th><th>Koli içi</th><th>Direkt adet</th><th>Toplam</th><th>Alış</th><th>KDV</th><th>İsk.</th><th>Ek</th><th></th></tr>
              </thead>
              <tbody>
                {lines.map((line) => (
                  <tr key={line.id}>
                    <td>
                      <div className="grid gap-2">
                        <input value={line.barcode} onChange={(event) => updateLine(line.id, { barcode: event.target.value })} onBlur={(event) => fillFromCode(line.id, event.target.value)} placeholder="Barkod" />
                        <input value={line.oemCode} onChange={(event) => updateLine(line.id, { oemCode: event.target.value })} onBlur={(event) => fillFromCode(line.id, event.target.value)} placeholder="OEM" />
                      </div>
                    </td>
                    <td><input value={line.name} onChange={(event) => updateLine(line.id, { name: event.target.value })} placeholder="Ürün adı" /></td>
                    <td><input value={line.brand} onChange={(event) => updateLine(line.id, { brand: event.target.value })} placeholder="Marka" /></td>
                    <td>
                      <div className="grid gap-2">
                        <input value={line.vehicleBrand} onChange={(event) => updateLine(line.id, { vehicleBrand: event.target.value })} placeholder="Araç markası" />
                        <input value={line.vehicleModel} onChange={(event) => updateLine(line.id, { vehicleModel: event.target.value })} placeholder="Model" />
                      </div>
                    </td>
                    <td>
                      <div className="grid gap-2">
                        <input value={line.category} onChange={(event) => updateLine(line.id, { category: event.target.value })} placeholder="Kategori" />
                        <input value={line.shelfLocation} onChange={(event) => updateLine(line.id, { shelfLocation: event.target.value })} placeholder="Raf" />
                      </div>
                    </td>
                    <td><input type="number" min="0" value={line.boxCount} onChange={(event) => updateLine(line.id, { boxCount: Number(event.target.value) })} /></td>
                    <td><input type="number" min="0" value={line.unitsPerBox} onChange={(event) => updateLine(line.id, { unitsPerBox: Number(event.target.value) })} /></td>
                    <td><input type="number" min="0" value={line.directQuantity} onChange={(event) => updateLine(line.id, { directQuantity: Number(event.target.value) })} /></td>
                    <td className="font-extrabold">{getLineQuantity(line)}</td>
                    <td><input type="number" min="0" value={line.unitPurchasePrice} onChange={(event) => updateLine(line.id, { unitPurchasePrice: Number(event.target.value) })} /></td>
                    <td><input type="number" min="0" value={line.taxRate} onChange={(event) => updateLine(line.id, { taxRate: Number(event.target.value) })} /></td>
                    <td><input type="number" min="0" value={line.discountRate} onChange={(event) => updateLine(line.id, { discountRate: Number(event.target.value) })} /></td>
                    <td><input type="number" min="0" value={line.extraCost} onChange={(event) => updateLine(line.id, { extraCost: Number(event.target.value) })} /></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="icon-button" type="button" onClick={() => setLines((current) => [...current, { ...line, id: String(Date.now()) }])} aria-label="Satırı çoğalt"><Copy size={16} /></button>
                        <button className="icon-button" type="button" onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))} aria-label="Satırı sil"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-4">
          <div className="stat-card">Toplam koli <strong>{totals.boxes}</strong></div>
          <div className="stat-card">Toplam ürün <strong>{totals.quantity}</strong></div>
          <div className="stat-card md:col-span-2">Toplam alış tutarı <strong>{formatPrice(totals.amount)}</strong></div>
        </section>

        <div className="flex justify-end">
          <button className="btn btn-primary" type="submit"><ClipboardCheck size={18} /> Özeti kontrol et ve kaydet</button>
        </div>
      </form>

      {confirmOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2 className="text-2xl font-extrabold">Mal kabul özeti</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="info-box"><span>Toplam koli</span><strong>{totals.boxes}</strong></div>
              <div className="info-box"><span>Toplam ürün</span><strong>{totals.quantity}</strong></div>
              <div className="info-box"><span>Alış tutarı</span><strong>{formatPrice(totals.amount)}</strong></div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn btn-secondary" type="button" onClick={() => setConfirmOpen(false)}>Geri dön</button>
              <button className="btn btn-primary" type="button" onClick={save}><Save size={18} /> Kaydı oluştur</button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function getLineQuantity(line: ReceiptLine) {
  const boxQuantity = Number(line.boxCount || 0) * Number(line.unitsPerBox || 0);
  return boxQuantity > 0 ? boxQuantity : Number(line.directQuantity || 0);
}
