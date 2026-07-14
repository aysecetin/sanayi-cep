import { Banknote, CreditCard, ScanBarcode, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import { api, BootstrapData } from "../services/api";
import { InventoryProduct } from "../types";
import { formatPrice } from "../utils/format";

type CartLine = {
  product: InventoryProduct;
  quantity: number;
  unitSalePrice: number;
  discount: number;
};

export default function RetailSalesPage() {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [barcode, setBarcode] = useState("");
  const [query, setQuery] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [paymentType, setPaymentType] = useState<"Nakit" | "Kart" | "Nakit + Kart">("Nakit");
  const [cashAmount, setCashAmount] = useState(0);
  const [cardAmount, setCardAmount] = useState(0);
  const [receivedAmount, setReceivedAmount] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "F2") document.getElementById("product-search")?.focus();
      if (event.key === "F4") setPaymentType("Nakit");
      if (event.key === "F5") setPaymentType("Kart");
      if (event.key === "F8") completeSale();
      if (event.key === "Escape") setError("");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const filteredProducts = useMemo(() => {
    const normalized = query.toLocaleLowerCase("tr-TR");
    return (data?.inventory ?? []).filter((item) => {
      const searchable = `${item.barcode} ${item.oemCode} ${item.productCode} ${item.name}`.toLocaleLowerCase("tr-TR");
      return searchable.includes(normalized);
    }).slice(0, 8);
  }, [data, query]);

  const subtotal = cart.reduce((sum, line) => sum + line.quantity * line.unitSalePrice, 0);
  const totalDiscount = cart.reduce((sum, line) => sum + line.discount, 0);
  const grandTotal = Math.max(subtotal - totalDiscount, 0);
  const estimatedCost = cart.reduce((sum, line) => sum + line.quantity * line.product.lastPurchasePrice, 0);
  const changeAmount = paymentType === "Nakit" ? Math.max(receivedAmount - grandTotal, 0) : 0;
  const isLoss = grandTotal < estimatedCost;

  async function refresh() {
    try {
      const result = await api.bootstrap();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "API bağlantısı kurulamadı.");
    }
  }

  function addProduct(product: InventoryProduct) {
    setError("");
    if (product.availableStock <= 0) {
      setError("Bu ürün için kullanılabilir stok yok.");
      return;
    }
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        if (existing.quantity + 1 > product.availableStock) return current;
        return current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line);
      }
      return [...current, { product, quantity: 1, unitSalePrice: product.salePrice, discount: 0 }];
    });
  }

  function scanBarcode() {
    const product = data?.inventory.find((item) => [item.barcode, item.oemCode, item.productCode].includes(barcode));
    if (!product) {
      setError("Ürün bulunamadı.");
      return;
    }
    addProduct(product);
    setBarcode("");
  }

  function updateQuantity(productId: string, quantity: number) {
    setCart((current) => current.map((line) => {
      if (line.product.id !== productId) return line;
      return { ...line, quantity: Math.min(Math.max(quantity, 1), line.product.availableStock) };
    }));
  }

  async function completeSale() {
    if (!cart.length) {
      setError("Sepet boş.");
      return;
    }
    if (paymentType === "Nakit" && receivedAmount < grandTotal) {
      setError("Verilen tutar satış tutarından düşük olamaz.");
      return;
    }
    if (isLoss) {
      setMessage(`Zarar uyarısı: Tahmini maliyet ${formatPrice(estimatedCost)}, satış tutarı ${formatPrice(grandTotal)}.`);
    }
    try {
      await api.createSale({
        customerId: customerId || undefined,
        items: cart.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
          unitSalePrice: line.unitSalePrice,
          discount: line.discount,
        })),
        payment: {
          paymentType,
          cashAmount: paymentType === "Kart" ? 0 : paymentType === "Nakit + Kart" ? cashAmount : grandTotal,
          cardAmount: paymentType === "Nakit" ? 0 : paymentType === "Nakit + Kart" ? cardAmount : grandTotal,
          receivedAmount: paymentType === "Nakit" ? receivedAmount : 0,
        },
      });
      setMessage("Satış tamamlandı. FIFO stok düşümü ve ödeme kaydı oluşturuldu.");
      setCart([]);
      setReceivedAmount(0);
      setCashAmount(0);
      setCardAmount(0);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Satış tamamlanamadı.");
    }
  }

  return (
    <DashboardShell>
      <div className="mb-6">
        <span className="eyebrow-dark">Perakende satış</span>
        <h1 className="mt-2 text-3xl font-extrabold">Kasa Satış Ekranı</h1>
        <p className="mt-2 text-sm text-slate-600">Kısayollar: F2 ürün ara, F4 nakit, F5 kart, F8 satışı tamamla.</p>
      </div>

      {message && <div className="mb-4 rounded-lg bg-green-50 p-4 font-bold text-green-700">{message}</div>}
      {error && <div className="mb-4 rounded-lg bg-red-50 p-4 font-bold text-red-700">{error}</div>}

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,360px)]">
        <section className="card min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold">Satış Sepeti</h2>
            <button className="btn btn-secondary btn-sm" type="button" onClick={() => setCart([])}><Trash2 size={16} /> Sepeti temizle</button>
          </div>
          <div className="mt-4 max-w-full overflow-x-auto">
            <table className="data-table min-w-[760px]">
              <thead>
                <tr><th>Barkod</th><th>Ürün</th><th>Birim satış</th><th>Adet</th><th>İskonto</th><th>Toplam</th><th>Mevcut stok</th><th></th></tr>
              </thead>
              <tbody>
                {cart.map((line) => (
                  <tr key={line.product.id}>
                    <td>{line.product.barcode}</td>
                    <td className="font-bold">{line.product.name}</td>
                    <td><input type="number" min="0" value={line.unitSalePrice} onChange={(event) => setCart((current) => current.map((item) => item.product.id === line.product.id ? { ...item, unitSalePrice: Number(event.target.value) } : item))} /></td>
                    <td><input type="number" min="1" max={line.product.availableStock} value={line.quantity} onChange={(event) => updateQuantity(line.product.id, Number(event.target.value))} /></td>
                    <td><input type="number" min="0" value={line.discount} onChange={(event) => setCart((current) => current.map((item) => item.product.id === line.product.id ? { ...item, discount: Number(event.target.value) } : item))} /></td>
                    <td className="font-extrabold">{formatPrice(line.quantity * line.unitSalePrice - line.discount)}</td>
                    <td>{line.product.availableStock}</td>
                    <td><button className="icon-button" type="button" onClick={() => setCart((current) => current.filter((item) => item.product.id !== line.product.id))}><Trash2 size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!cart.length && <div className="empty-state mt-4">Sepete ürün eklemek için barkod okutun veya ürün arayın.</div>}
        </section>

        <aside className="grid min-w-0 gap-4">
          <div className="card">
            <h2 className="text-xl font-extrabold">Ürün Ekle</h2>
            <label className="field mt-4"><span>Barkod / OEM / ürün kodu</span><div className="input-with-icon"><ScanBarcode size={17} /><input value={barcode} onChange={(event) => setBarcode(event.target.value)} onKeyDown={(event) => event.key === "Enter" && scanBarcode()} placeholder="Barkod okut" /></div></label>
            <button className="btn btn-primary mt-3 w-full" type="button" onClick={scanBarcode}>Barkodu onayla</button>
            <label className="field mt-4"><span>Ürün ara</span><div className="input-with-icon"><Search size={17} /><input id="product-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Far, tampon, OEM..." /></div></label>
            <div className="mt-3 grid gap-2">
              {filteredProducts.map((product) => (
                <button className="list-row text-left" type="button" key={product.id} onClick={() => addProduct(product)}>
                  <span className="min-w-0 truncate">{product.name}</span>
                  <strong>{product.availableStock} adet</strong>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-extrabold">Ödeme</h2>
            <label className="field mt-4"><span>Müşteri</span><select value={customerId} onChange={(event) => setCustomerId(event.target.value)}><option value="">Perakende müşteri</option>{data?.customers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button className={`btn ${paymentType === "Nakit" ? "btn-primary" : "btn-secondary"}`} type="button" onClick={() => setPaymentType("Nakit")}><Banknote size={17} /> Nakit</button>
              <button className={`btn ${paymentType === "Kart" ? "btn-primary" : "btn-secondary"}`} type="button" onClick={() => setPaymentType("Kart")}><CreditCard size={17} /> Kart</button>
              <button className={`btn ${paymentType === "Nakit + Kart" ? "btn-primary" : "btn-secondary"}`} type="button" onClick={() => setPaymentType("Nakit + Kart")}>Karma</button>
            </div>
            {paymentType === "Nakit" && <label className="field mt-4"><span>Verilen tutar</span><input type="number" value={receivedAmount} onChange={(event) => setReceivedAmount(Number(event.target.value))} /></label>}
            {paymentType === "Nakit + Kart" && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="field"><span>Nakit</span><input type="number" value={cashAmount} onChange={(event) => setCashAmount(Number(event.target.value))} /></label>
                <label className="field"><span>Kart</span><input type="number" value={cardAmount} onChange={(event) => setCardAmount(Number(event.target.value))} /></label>
              </div>
            )}
            <div className="mt-5 grid gap-2 text-sm">
              <div className="list-row"><span>Genel toplam</span><strong>{formatPrice(subtotal)}</strong></div>
              <div className="list-row"><span>Toplam iskonto</span><strong>{formatPrice(totalDiscount)}</strong></div>
              <div className="list-row"><span>Tahsil edilecek</span><strong>{formatPrice(grandTotal)}</strong></div>
              <div className="list-row"><span>Para üstü</span><strong>{formatPrice(changeAmount)}</strong></div>
            </div>
            {isLoss && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700">Bu satış tahmini olarak zarar oluşturuyor. Yetkili kullanıcı onayı gerekir.</div>}
            <button className="btn btn-primary mt-5 w-full" type="button" onClick={completeSale}><ShoppingCart size={18} /> Satışı tamamla</button>
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
