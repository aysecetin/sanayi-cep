import assert from "node:assert/strict";
import test from "node:test";
import { createSale } from "./fifo.js";

test("FIFO satış birden fazla partiden doğru maliyet hesaplar", () => {
  const data = createTestDatabase();

  const result = createSale(data, {
    items: [{ productId: "urun-1", quantity: 5, unitSalePrice: 100, discount: 0 }],
    payment: { paymentType: "Nakit", cashAmount: 500, cardAmount: 0, receivedAmount: 500 },
  }, { companyId: "firma-1", userId: "user-admin" });

  assert.equal(result.sale.totalCost, 280);
  assert.equal(result.batches.length, 2);
  assert.equal(result.batches[0].usedQuantity, 3);
  assert.equal(result.batches[1].usedQuantity, 2);
  assert.equal(data.stockBatches[0].remainingQuantity, 0);
  assert.equal(data.stockBatches[1].remainingQuantity, 8);
});

test("Stoktan fazla satış engellenir", () => {
  const data = createTestDatabase();

  assert.throws(() => createSale(data, {
    items: [{ productId: "urun-1", quantity: 99, unitSalePrice: 100, discount: 0 }],
    payment: { paymentType: "Nakit", cashAmount: 9900, cardAmount: 0, receivedAmount: 9900 },
  }, { companyId: "firma-1", userId: "user-admin" }), /Yetersiz stok/);
});

test("Nakit ödemede yetersiz verilen tutar engellenir", () => {
  const data = createTestDatabase();

  assert.throws(() => createSale(data, {
    items: [{ productId: "urun-1", quantity: 1, unitSalePrice: 100, discount: 0 }],
    payment: { paymentType: "Nakit", cashAmount: 100, cardAmount: 0, receivedAmount: 50 },
  }, { companyId: "firma-1", userId: "user-admin" }), /Verilen tutar/);
});

function createTestDatabase() {
  return {
    users: [{
      id: "user-admin",
      companyId: "firma-1",
      permissions: ["SALE_CREATE", "LOSS_SALE_APPROVE"],
    }],
    products: [{
      id: "urun-1",
      companyId: "firma-1",
      barcode: "123",
      name: "Test Far",
      taxRate: 20,
      salePrice: 100,
    }],
    stockBatches: [
      {
        id: "parti-1",
        companyId: "firma-1",
        productId: "urun-1",
        purchaseDate: "2026-01-01",
        createdAt: "2026-01-01T00:00:00.000Z",
        remainingQuantity: 3,
        unitPurchasePrice: 50,
      },
      {
        id: "parti-2",
        companyId: "firma-1",
        productId: "urun-1",
        purchaseDate: "2026-01-02",
        createdAt: "2026-01-02T00:00:00.000Z",
        remainingQuantity: 10,
        unitPurchasePrice: 65,
      },
    ],
    stockMovements: [],
    sales: [],
    saleItems: [],
    saleItemBatches: [],
    payments: [],
  };
}
