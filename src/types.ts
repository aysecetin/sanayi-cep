export type PartType = "Orijinal" | "Yan sanayi" | "Çıkma";
export type StockStatus = "Stokta var" | "Sınırlı stok" | "Talep üzerine";
export type RequestStatus = "Yeni" | "Görüşüldü" | "Satışa Döndü" | "Uygun Değil";
export type AccountStatus = "Açık" | "Tahsilat Bekliyor" | "Ödendi";
export type MovementType = "Giriş" | "Çıkış" | "Sayım";

export interface Seller {
  id: string;
  name: string;
  avatar: string;
  description: string;
  brands: string[];
  location: string;
  district: string;
  city: string;
  hours: string;
  phone: string;
  whatsapp: string;
  badges: string[];
  package: string;
  approved: boolean;
}

export interface Part {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: string;
  compatibility: string;
  oem: string;
  type: PartType;
  price: number;
  stock: number;
  status: StockStatus;
  sellerId: string;
  visible: boolean;
  description: string;
}

export interface CustomerRequest {
  id: string;
  customerName: string;
  phone: string;
  vehicle: string;
  partName: string;
  note: string;
  date: string;
  status: RequestStatus;
}

export interface CariAccount {
  id: string;
  customerName: string;
  phone: string;
  accountType: "Müşteri" | "Esnaf" | "Servis";
  debit: number;
  credit: number;
  lastTransaction: string;
  note: string;
  status: AccountStatus;
}

export interface WarehouseItem {
  id: string;
  partName: string;
  warehouse: string;
  shelf: string;
  box: string;
  quantity: number;
  lastMovement: string;
  movementType: MovementType;
  note: string;
}

export interface Supplier {
  id: string;
  companyId: string;
  name: string;
  phone: string;
}

export interface Warehouse {
  id: string;
  companyId: string;
  name: string;
  location: string;
}

export interface Customer {
  id: string;
  companyId: string;
  name: string;
  phone: string;
}

export interface InventoryProduct {
  id: string;
  companyId: string;
  barcode: string;
  oemCode: string;
  productCode: string;
  name: string;
  brand: string;
  vehicleBrand: string;
  vehicleModel: string;
  category: string;
  shelfLocation: string;
  minimumStock: number;
  salePrice: number;
  taxRate: number;
  totalStock: number;
  reservedStock: number;
  availableStock: number;
  lastPurchasePrice: number;
  lastPurchaseDate: string | null;
  stockStatus: "Yeterli" | "Minimum stok" | "Tükendi";
  batches: StockBatch[];
}

export interface StockBatch {
  id: string;
  companyId: string;
  productId: string;
  supplierId: string;
  warehouseId: string;
  documentNo: string;
  purchaseDate: string;
  lotNumber: string;
  boxCount: number;
  unitsPerBox: number;
  totalQuantity: number;
  unitPurchasePrice: number;
  boxPurchasePrice: number;
  taxRate: number;
  discountRate: number;
  extraCost: number;
  remainingQuantity: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  companyId: string;
  productId: string;
  stockBatchId: string;
  type: string;
  previousQuantity: number;
  changeQuantity: number;
  newQuantity: number;
  relatedRecordType: string;
  relatedRecordId: string;
  description: string;
  createdBy: string;
  createdAt: string;
}

export interface SaleRecord {
  id: string;
  companyId: string;
  saleNumber: string;
  saleDate: string;
  customerId: string | null;
  cashierId: string;
  subtotal: number;
  totalDiscount: number;
  totalTax: number;
  grandTotal: number;
  totalCost: number;
  grossProfit: number;
  profitRate: number;
  paymentType: "Nakit" | "Kart" | "Nakit + Kart";
  cashAmount: number;
  cardAmount: number;
  receivedAmount: number;
  changeAmount: number;
  status: "Tamamlandı" | "İptal";
  items?: SaleItem[];
}

export interface SaleItem {
  id: string;
  saleId: string;
  productId: string;
  barcode: string;
  productName: string;
  quantity: number;
  unitSalePrice: number;
  discount: number;
  tax: number;
  lineTotal: number;
  lineCost: number;
  lineProfit: number;
}
