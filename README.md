# Sanayi Cep

**A marketplace and shop-management prototype for small auto spare-part shops.**
Customers search for a part online instead of walking from shop to shop; shop owners get a digital storefront and only the back-office modules they actually need.

**Live demo:** [otoparca-bul.vercel.app](https://otoparca-bul.vercel.app)

![Sanayi Cep home page](public/sanayi-hero.png)

## Background

Built during my internship at Pro Yıldız Yazılım (2026). My supervisor ran the needs analysis by interviewing shop owners in the local industrial district; we went through the findings together, and I designed and built the prototype from them. It is a clickable MVP meant to put the idea in front of shop owners and investors, not a finished commercial product.

## What it does

**For customers**
- Search and filter parts, open a part's detail page, see which shop has it
- Shop profile pages with featured parts and a one-tap WhatsApp or phone contact

**For shop owners**: modular, so a shop pays only for what it uses

| Package | For | Modules |
| --- | --- | --- |
| Storefront | Shops with no website | Digital profile, featured parts, WhatsApp requests |
| Accounts | Shops that track customer credit, not stock | Receivables and payables |
| Stock + Warehouse | Shops that need to know what's on which shelf | Stock levels, low-stock alerts, warehouse/shelf/bin location |
| Full | Everything above | Plus incoming requests and dashboard stats |

## The interesting part: batch stock and FIFO costing

Spare parts are bought at different prices over time, so a single "average cost" hides the real margin. Sanayi Cep keeps every purchase as its own batch:

- **Goods receipt.** Each purchase (supplier, warehouse, date, document no.) creates a new stock batch, even for a product already in stock at another price. Products are found by barcode, OEM code or product code, or created on the spot.
- **FIFO sales.** A retail sale draws from the oldest batches first and can span several of them. The batches used are stored on the sale, so cost and gross profit are exact.
  *Example: 3 units from a batch bought at 50 TL plus 2 from one at 65 TL gives a cost of 280 TL.*
- **Checkout.** Cash, card or split payment; change is calculated for cash.
- **Cancellation.** Cancelling a sale returns the units to the exact batches they came from and writes a reverse stock movement, so the ledger stays auditable.

The logic lives in [`server/fifo.js`](server/fifo.js) and is covered by tests in [`server/fifo.test.js`](server/fifo.test.js): a multi-batch sale costs correctly, selling more than is in stock is rejected, and an underpaid cash sale is rejected.

## Tech

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Node.js HTTP API · Node test runner

The API keeps data in a JSON file (`server/data/database.json`) behind its own module, so it can move to SQLite or PostgreSQL without touching the frontend.

### API

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/bootstrap`, `/api/inventory`, `/api/stock-movements`, `/api/sales`, `/api/sales/:id` |
| `POST` | `/api/purchase-receipts`, `/api/sales`, `/api/sales/:id/cancel` |

## Run it locally

```bash
npm install
npm run dev:full   # API + frontend
npm test           # FIFO tests
```

The app opens at `http://127.0.0.1:5173/`.

## Prototype limits

No real payments or POS integration (card is recorded as a payment type only), demo sign-in only, WhatsApp links are in demo format, and some storefront pages still read from `src/data/mockData.ts`.
