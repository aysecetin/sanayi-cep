import http from "node:http";
import { URL } from "node:url";
import { demoContext, readDatabase, transaction } from "./database.js";
import { cancelSale, createPurchaseReceipt, createSale, getInventorySummary } from "./fifo.js";

const port = Number(process.env.PORT || 4174);

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);

    if (request.method === "OPTIONS") {
      return send(response, 204, null);
    }

    if (url.pathname === "/api/health") {
      return send(response, 200, { ok: true, service: "Sanayi Cep API" });
    }

    if (request.method === "GET" && url.pathname === "/api/bootstrap") {
      const data = await readDatabase();
      return send(response, 200, scoped(data));
    }

    if (request.method === "GET" && url.pathname === "/api/inventory") {
      const data = await readDatabase();
      return send(response, 200, getInventorySummary(data, demoContext.companyId));
    }

    if (request.method === "GET" && url.pathname === "/api/stock-movements") {
      const data = await readDatabase();
      return send(response, 200, data.stockMovements.filter((item) => item.companyId === demoContext.companyId).reverse());
    }

    if (request.method === "POST" && url.pathname === "/api/purchase-receipts") {
      const body = await readBody(request);
      const result = await transaction((data) => createPurchaseReceipt(data, body, demoContext));
      return send(response, 201, result);
    }

    if (request.method === "POST" && url.pathname === "/api/sales") {
      const body = await readBody(request);
      const result = await transaction((data) => createSale(data, body, demoContext));
      return send(response, 201, result);
    }

    if (request.method === "GET" && url.pathname === "/api/sales") {
      const data = await readDatabase();
      const sales = data.sales
        .filter((sale) => sale.companyId === demoContext.companyId)
        .map((sale) => ({
          ...sale,
          items: data.saleItems.filter((item) => item.saleId === sale.id),
          payment: data.payments.find((payment) => payment.saleId === sale.id),
        }))
        .reverse();
      return send(response, 200, sales);
    }

    const saleDetailMatch = url.pathname.match(/^\/api\/sales\/([^/]+)$/);
    if (request.method === "GET" && saleDetailMatch) {
      const data = await readDatabase();
      const sale = data.sales.find((item) => item.companyId === demoContext.companyId && item.id === saleDetailMatch[1]);
      if (!sale) return send(response, 404, { code: "SALE_NOT_FOUND", message: "Satış bulunamadı." });
      const items = data.saleItems.filter((item) => item.saleId === sale.id);
      return send(response, 200, {
        ...sale,
        items: items.map((item) => ({
          ...item,
          batches: data.saleItemBatches.filter((batch) => batch.saleItemId === item.id),
        })),
        payment: data.payments.find((payment) => payment.saleId === sale.id),
      });
    }

    const cancelMatch = url.pathname.match(/^\/api\/sales\/([^/]+)\/cancel$/);
    if (request.method === "POST" && cancelMatch) {
      const body = await readBody(request);
      const result = await transaction((data) => cancelSale(data, cancelMatch[1], body, demoContext));
      return send(response, 200, result);
    }

    return send(response, 404, { code: "NOT_FOUND", message: "API adresi bulunamadı." });
  } catch (error) {
    return send(response, error.status || 500, {
      code: error.code || "SERVER_ERROR",
      message: error.message || "Beklenmeyen bir hata oluştu.",
    });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Sanayi Cep API http://127.0.0.1:${port} adresinde çalışıyor`);
});

function scoped(data) {
  const companyId = demoContext.companyId;
  return {
    companies: data.companies.filter((item) => item.id === companyId),
    users: data.users.filter((item) => item.companyId === companyId),
    suppliers: data.suppliers.filter((item) => item.companyId === companyId),
    warehouses: data.warehouses.filter((item) => item.companyId === companyId),
    customers: data.customers.filter((item) => item.companyId === companyId),
    products: data.products.filter((item) => item.companyId === companyId),
    inventory: getInventorySummary(data, companyId),
  };
}

async function readBody(request) {
  let raw = "";
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

function send(response, status, body) {
  response.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(body === null ? "" : JSON.stringify(body));
}
