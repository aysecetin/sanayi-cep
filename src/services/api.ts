import { Customer, InventoryProduct, SaleRecord, StockMovement, Supplier, Warehouse } from "../types";

export interface BootstrapData {
  suppliers: Supplier[];
  warehouses: Warehouse[];
  customers: Customer[];
  inventory: InventoryProduct[];
}

export interface PurchaseReceiptPayload {
  supplierId: string;
  warehouseId: string;
  documentNo: string;
  purchaseDate: string;
  description?: string;
  items: Array<{
    productId?: string;
    barcode?: string;
    oemCode?: string;
    productCode?: string;
    name?: string;
    brand?: string;
    vehicleBrand?: string;
    vehicleModel?: string;
    category?: string;
    shelfLocation?: string;
    boxCount: number;
    unitsPerBox: number;
    directQuantity: number;
    unitPurchasePrice: number;
    taxRate: number;
    discountRate: number;
    extraCost: number;
  }>;
}

export interface SalePayload {
  customerId?: string;
  warehouseId?: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitSalePrice: number;
    discount: number;
  }>;
  payment: {
    paymentType: "Nakit" | "Kart" | "Nakit + Kart";
    cashAmount: number;
    cardAmount: number;
    receivedAmount: number;
  };
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || "İşlem tamamlanamadı.");
  }
  return data as T;
}

export const api = {
  bootstrap: () => request<BootstrapData>("/api/bootstrap"),
  inventory: () => request<InventoryProduct[]>("/api/inventory"),
  stockMovements: () => request<StockMovement[]>("/api/stock-movements"),
  createPurchaseReceipt: (payload: PurchaseReceiptPayload) => request("/api/purchase-receipts", {
    method: "POST",
    body: JSON.stringify(payload),
  }),
  createSale: (payload: SalePayload) => request<{ sale: SaleRecord }>("/api/sales", {
    method: "POST",
    body: JSON.stringify(payload),
  }),
  sales: () => request<SaleRecord[]>("/api/sales"),
  cancelSale: (saleId: string, reason: string) => request<SaleRecord>(`/api/sales/${saleId}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  }),
};
