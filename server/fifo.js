import { createId } from "./database.js";

export function requirePermission(data, userId, permission) {
  const user = data.users.find((item) => item.id === userId);
  if (!user || !user.permissions.includes(permission)) {
    const error = new Error("Bu işlem için yetkiniz yok.");
    error.status = 403;
    error.code = "UNAUTHORIZED_OPERATION";
    throw error;
  }
  return user;
}

export function getInventorySummary(data, companyId) {
  return data.products
    .filter((product) => product.companyId === companyId)
    .map((product) => {
      const batches = data.stockBatches
        .filter((batch) => batch.companyId === companyId && batch.productId === product.id)
        .sort((a, b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());
      const totalStock = batches.reduce((sum, batch) => sum + batch.remainingQuantity, 0);
      const reservedStock = 0;
      const lastBatch = [...batches].sort((a, b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime())[0];

      return {
        ...product,
        totalStock,
        reservedStock,
        availableStock: totalStock - reservedStock,
        lastPurchasePrice: lastBatch?.unitPurchasePrice ?? 0,
        lastPurchaseDate: lastBatch?.purchaseDate ?? null,
        stockStatus: totalStock <= 0 ? "Tükendi" : totalStock <= product.minimumStock ? "Minimum stok" : "Yeterli",
        batches,
      };
    });
}

export function allocateFifo(data, { companyId, productId, quantity }) {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    const error = new Error("Geçersiz adet.");
    error.status = 400;
    error.code = "INVALID_QUANTITY";
    throw error;
  }

  const batches = data.stockBatches
    .filter((batch) => batch.companyId === companyId && batch.productId === productId && batch.remainingQuantity > 0)
    .sort((a, b) => {
      const byDate = new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime();
      return byDate || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  const available = batches.reduce((sum, batch) => sum + batch.remainingQuantity, 0);
  if (available < quantity) {
    const error = new Error(`Yetersiz stok. Kullanılabilir stok: ${available}`);
    error.status = 409;
    error.code = "INSUFFICIENT_STOCK";
    throw error;
  }

  let remaining = quantity;
  const allocations = [];

  for (const batch of batches) {
    if (remaining <= 0) break;
    const usedQuantity = Math.min(batch.remainingQuantity, remaining);
    allocations.push({
      stockBatchId: batch.id,
      usedQuantity,
      unitPurchasePrice: batch.unitPurchasePrice,
      totalCost: usedQuantity * batch.unitPurchasePrice,
      previousQuantity: batch.remainingQuantity,
      newQuantity: batch.remainingQuantity - usedQuantity,
    });
    remaining -= usedQuantity;
  }

  return allocations;
}

export function createPurchaseReceipt(data, payload, context) {
  requirePermission(data, context.userId, "PURCHASE_CREATE");

  const now = new Date().toISOString();
  const receiptId = createId("alis");
  const items = payload.items ?? [];

  if (!payload.supplierId) throwValidation("Tedarikçi seçimi zorunludur.", "SUPPLIER_REQUIRED");
  if (!payload.documentNo) throwValidation("İrsaliye veya fatura numarası zorunludur.", "DOCUMENT_REQUIRED");
  if (!items.length) throwValidation("En az bir ürün satırı eklenmelidir.", "EMPTY_RECEIPT");

  const duplicateDocument = data.purchaseReceipts.some(
    (receipt) => receipt.companyId === context.companyId && receipt.documentNo === payload.documentNo,
  );
  if (duplicateDocument) throwValidation("Bu belge numarasıyla daha önce mal kabul yapılmış.", "DUPLICATE_DOCUMENT");

  const receipt = {
    id: receiptId,
    companyId: context.companyId,
    supplierId: payload.supplierId,
    warehouseId: payload.warehouseId,
    documentNo: payload.documentNo,
    purchaseDate: payload.purchaseDate,
    totalBoxes: 0,
    totalQuantity: 0,
    totalAmount: 0,
    description: payload.description ?? "",
    createdBy: context.userId,
    createdAt: now,
  };

  data.purchaseReceipts.push(receipt);

  for (const item of items) {
    const product = findOrCreateProduct(data, item, context, now);
    const boxCount = Number(item.boxCount || 0);
    const unitsPerBox = Number(item.unitsPerBox || 0);
    const directQuantity = Number(item.directQuantity || 0);
    const totalQuantity = boxCount > 0 && unitsPerBox > 0 ? boxCount * unitsPerBox : directQuantity;
    const unitPurchasePrice = Number(item.unitPurchasePrice);
    const discountRate = Number(item.discountRate || 0);
    const taxRate = Number(item.taxRate || product.taxRate || 20);
    const extraCost = Number(item.extraCost || 0);

    if (!Number.isFinite(totalQuantity) || totalQuantity <= 0) throwValidation("Toplam ürün adedi sıfırdan büyük olmalıdır.", "INVALID_QUANTITY");
    if (!Number.isFinite(unitPurchasePrice) || unitPurchasePrice <= 0) throwValidation("Alış fiyatı zorunludur.", "INVALID_PRICE");

    const itemId = createId("alis-kalem");
    const batchId = createId("parti");
    const grossAmount = totalQuantity * unitPurchasePrice;
    const discountedAmount = grossAmount - grossAmount * (discountRate / 100);
    const lineAmount = discountedAmount + extraCost;

    data.purchaseReceiptItems.push({
      id: itemId,
      companyId: context.companyId,
      purchaseReceiptId: receiptId,
      productId: product.id,
      barcode: product.barcode,
      oemCode: product.oemCode,
      productName: product.name,
      boxCount,
      unitsPerBox,
      totalQuantity,
      unitPurchasePrice,
      boxPurchasePrice: boxCount > 0 ? unitPurchasePrice * unitsPerBox : 0,
      taxRate,
      discountRate,
      extraCost,
      lineAmount,
    });

    data.stockBatches.push({
      id: batchId,
      companyId: context.companyId,
      productId: product.id,
      supplierId: payload.supplierId,
      warehouseId: payload.warehouseId,
      documentNo: payload.documentNo,
      purchaseDate: payload.purchaseDate,
      lotNumber: item.lotNumber || `LOT-${new Date(payload.purchaseDate).getTime()}-${product.productCode}`,
      boxCount,
      unitsPerBox,
      totalQuantity,
      unitPurchasePrice,
      boxPurchasePrice: boxCount > 0 ? unitPurchasePrice * unitsPerBox : 0,
      taxRate,
      discountRate,
      extraCost,
      remainingQuantity: totalQuantity,
      createdBy: context.userId,
      createdAt: now,
      updatedAt: now,
    });

    data.stockMovements.push({
      id: createId("hareket"),
      companyId: context.companyId,
      productId: product.id,
      stockBatchId: batchId,
      type: "Mal kabul",
      previousQuantity: 0,
      changeQuantity: totalQuantity,
      newQuantity: totalQuantity,
      relatedRecordType: "purchase_receipt",
      relatedRecordId: receiptId,
      description: payload.documentNo,
      createdBy: context.userId,
      createdAt: now,
    });

    receipt.totalBoxes += boxCount;
    receipt.totalQuantity += totalQuantity;
    receipt.totalAmount += lineAmount;
  }

  return receipt;
}

export function createSale(data, payload, context) {
  requirePermission(data, context.userId, "SALE_CREATE");

  const now = new Date().toISOString();
  const saleId = createId("satis");
  const items = payload.items ?? [];
  if (!items.length) throwValidation("Sepet boş olamaz.", "EMPTY_CART");

  const saleNumber = `SAT-${new Date().getFullYear()}-${String(data.sales.length + 1).padStart(5, "0")}`;
  let subtotal = 0;
  let totalDiscount = 0;
  let totalTax = 0;
  let totalCost = 0;
  const saleItems = [];
  const saleItemBatches = [];

  for (const item of items) {
    const product = data.products.find((entry) => entry.companyId === context.companyId && entry.id === item.productId);
    if (!product) throwValidation("Ürün bulunamadı.", "PRODUCT_NOT_FOUND");

    const quantity = Number(item.quantity);
    const unitSalePrice = Number(item.unitSalePrice ?? product.salePrice);
    const discount = Number(item.discount || 0);
    if (!Number.isFinite(quantity) || quantity <= 0) throwValidation("Geçersiz adet.", "INVALID_QUANTITY");
    if (!Number.isFinite(unitSalePrice) || unitSalePrice < 0) throwValidation("Geçersiz fiyat.", "INVALID_PRICE");

    const allocations = allocateFifo(data, { companyId: context.companyId, productId: product.id, quantity });
    const saleItemId = createId("satis-kalem");
    const gross = quantity * unitSalePrice;
    const lineDiscount = Math.min(discount, gross);
    const taxable = gross - lineDiscount;
    const tax = taxable * ((product.taxRate || 20) / 100);
    const lineTotal = taxable;
    const lineCost = allocations.reduce((sum, allocation) => sum + allocation.totalCost, 0);
    const lineProfit = lineTotal - lineCost;

    subtotal += gross;
    totalDiscount += lineDiscount;
    totalTax += tax;
    totalCost += lineCost;

    saleItems.push({
      id: saleItemId,
      companyId: context.companyId,
      saleId,
      productId: product.id,
      barcode: product.barcode,
      productName: product.name,
      quantity,
      unitSalePrice,
      discount: lineDiscount,
      tax,
      lineTotal,
      lineCost,
      lineProfit,
    });

    for (const allocation of allocations) {
      const batch = data.stockBatches.find((entry) => entry.id === allocation.stockBatchId);
      batch.remainingQuantity = allocation.newQuantity;
      batch.updatedAt = now;

      saleItemBatches.push({
        id: createId("satis-parti"),
        companyId: context.companyId,
        saleItemId,
        stockBatchId: allocation.stockBatchId,
        usedQuantity: allocation.usedQuantity,
        unitPurchasePrice: allocation.unitPurchasePrice,
        totalCost: allocation.totalCost,
      });

      data.stockMovements.push({
        id: createId("hareket"),
        companyId: context.companyId,
        productId: product.id,
        stockBatchId: allocation.stockBatchId,
        type: "Perakende satış",
        previousQuantity: allocation.previousQuantity,
        changeQuantity: -allocation.usedQuantity,
        newQuantity: allocation.newQuantity,
        relatedRecordType: "sale",
        relatedRecordId: saleId,
        description: saleNumber,
        createdBy: context.userId,
        createdAt: now,
      });
    }
  }

  const grandTotal = subtotal - totalDiscount;
  const payment = normalizePayment(payload.payment, grandTotal);
  const grossProfit = grandTotal - totalCost;
  const isLossSale = grossProfit < 0;

  if (isLossSale) {
    requirePermission(data, context.userId, "LOSS_SALE_APPROVE");
  }

  const sale = {
    id: saleId,
    companyId: context.companyId,
    warehouseId: payload.warehouseId || "depo-ana",
    customerId: payload.customerId || null,
    cashierId: context.userId,
    saleNumber,
    saleDate: now,
    subtotal,
    totalDiscount,
    totalTax,
    grandTotal,
    totalCost,
    grossProfit,
    profitRate: grandTotal > 0 ? (grossProfit / grandTotal) * 100 : 0,
    paymentType: payment.paymentType,
    cashAmount: payment.cashAmount,
    cardAmount: payment.cardAmount,
    receivedAmount: payment.receivedAmount,
    changeAmount: payment.changeAmount,
    status: "Tamamlandı",
    description: payload.description || "",
    cancelledBy: null,
    cancelReason: null,
    cancelledAt: null,
    createdAt: now,
  };

  data.sales.push(sale);
  data.saleItems.push(...saleItems);
  data.saleItemBatches.push(...saleItemBatches);
  data.payments.push({
    id: createId("odeme"),
    companyId: context.companyId,
    saleId,
    paymentType: payment.paymentType,
    cashAmount: payment.cashAmount,
    cardAmount: payment.cardAmount,
    receivedAmount: payment.receivedAmount,
    changeAmount: payment.changeAmount,
    createdAt: now,
  });

  return { sale, items: saleItems, batches: saleItemBatches };
}

export function cancelSale(data, saleId, payload, context) {
  requirePermission(data, context.userId, "SALE_CANCEL");
  const sale = data.sales.find((entry) => entry.companyId === context.companyId && entry.id === saleId);
  if (!sale) throwValidation("Satış bulunamadı.", "SALE_NOT_FOUND");
  if (sale.status === "İptal") throwValidation("Bu satış daha önce iptal edilmiş.", "SALE_ALREADY_CANCELLED");

  const now = new Date().toISOString();
  const saleItems = data.saleItems.filter((item) => item.saleId === sale.id);

  for (const saleItem of saleItems) {
    const allocations = data.saleItemBatches.filter((item) => item.saleItemId === saleItem.id);
    for (const allocation of allocations) {
      const batch = data.stockBatches.find((entry) => entry.id === allocation.stockBatchId);
      const previousQuantity = batch.remainingQuantity;
      batch.remainingQuantity += allocation.usedQuantity;
      batch.updatedAt = now;
      data.stockMovements.push({
        id: createId("hareket"),
        companyId: context.companyId,
        productId: saleItem.productId,
        stockBatchId: batch.id,
        type: "Satış iptali",
        previousQuantity,
        changeQuantity: allocation.usedQuantity,
        newQuantity: batch.remainingQuantity,
        relatedRecordType: "sale",
        relatedRecordId: sale.id,
        description: payload.reason || "Satış iptali",
        createdBy: context.userId,
        createdAt: now,
      });
    }
  }

  sale.status = "İptal";
  sale.cancelledBy = context.userId;
  sale.cancelReason = payload.reason || "";
  sale.cancelledAt = now;
  return sale;
}

function findOrCreateProduct(data, item, context, now) {
  const code = String(item.barcode || item.oemCode || item.productCode || "").trim();
  let product = data.products.find((entry) => (
    entry.companyId === context.companyId &&
    (entry.barcode === code || entry.oemCode === code || entry.productCode === code || entry.id === item.productId)
  ));

  if (product) return product;
  if (!item.name) throwValidation("Ürün bulunamadı. Hızlı ürün oluşturma için ürün adı zorunludur.", "PRODUCT_NAME_REQUIRED");

  product = {
    id: createId("urun"),
    companyId: context.companyId,
    barcode: String(item.barcode || ""),
    oemCode: String(item.oemCode || ""),
    productCode: String(item.productCode || createId("kod")),
    name: String(item.name),
    brand: String(item.brand || ""),
    vehicleBrand: String(item.vehicleBrand || item.brand || ""),
    vehicleModel: String(item.vehicleModel || ""),
    category: String(item.category || "Genel"),
    shelfLocation: String(item.shelfLocation || ""),
    minimumStock: Number(item.minimumStock || 1),
    salePrice: Number(item.salePrice || item.unitPurchasePrice * 1.25),
    taxRate: Number(item.taxRate || 20),
    createdAt: now,
  };
  data.products.push(product);
  return product;
}

function normalizePayment(payment = {}, grandTotal) {
  const paymentType = payment.paymentType || "Nakit";
  const cashAmount = Number(payment.cashAmount || 0);
  const cardAmount = Number(payment.cardAmount || 0);
  const receivedAmount = Number(payment.receivedAmount || cashAmount);
  const paidAmount = cashAmount + cardAmount;

  if (paymentType === "Nakit" && receivedAmount < grandTotal) {
    throwValidation("Verilen tutar satış tutarından düşük olamaz.", "INSUFFICIENT_RECEIVED_AMOUNT");
  }

  if (paymentType === "Kart" && cardAmount !== grandTotal) {
    throwValidation("Kart tutarı satış toplamına eşit olmalıdır.", "PAYMENT_TOTAL_MISMATCH");
  }

  if (paymentType === "Nakit + Kart" && paidAmount !== grandTotal) {
    throwValidation("Nakit ve kart toplamı satış tutarına eşit olmalıdır.", "PAYMENT_TOTAL_MISMATCH");
  }

  return {
    paymentType,
    cashAmount: paymentType === "Kart" ? 0 : cashAmount || grandTotal,
    cardAmount: paymentType === "Nakit" ? 0 : cardAmount,
    receivedAmount,
    changeAmount: paymentType === "Nakit" ? receivedAmount - grandTotal : 0,
  };
}

function throwValidation(message, code) {
  const error = new Error(message);
  error.status = 400;
  error.code = code;
  throw error;
}
