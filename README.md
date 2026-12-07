<div align="center">
  <img src="public/logo.png" alt="hlquery logo" width="140">
</div>

<div align="center">

**An open source dashboard you can customize for your next project.**

[![Website](https://img.shields.io/badge/Website-hlquery.com-blue?logo=google-chrome&logoColor=white&labelColor=000000)](https://www.hlquery.com)
[![Docs](https://img.shields.io/badge/Docs-docs.hlquery.com-brightgreen?logo=readthedocs&logoColor=white&labelColor=000000)](https://docs.hlquery.com/)
[![Follow hlquery](https://img.shields.io/badge/Follow-%40hlquery-blue?logo=x&logoColor=white&labelColor=000000)](https://x.com/hlquery)
[![Vue](https://img.shields.io/badge/Vue-3-42b883?logo=vuedotjs&logoColor=white&labelColor=000000)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-Build-646cff?logo=vite&logoColor=white&labelColor=000000)](https://vite.dev/)
[![Dashboard](https://img.shields.io/badge/Dashboard-Live%20demo-0ea5e9?logo=chartdotjs&logoColor=white&labelColor=000000)](https://dashboard.hlquery.com/)

[Getting started](#getting-started) · [Store workflows](#store-workflows) · [Demo data](#demo-data) · [Development](#development-commands)

</div>

> **Everyday Supply** is a sample store selling everyday essentials.
> Explore it at [https://dashboard.hlquery.com/](https://dashboard.hlquery.com/).

### What is the dashboard?

The HLQuery dashboard is an open source starting point built with **Vue 3, Vuetify, Chart.js, Vite, and Lucide icons**. The included ecommerce demo connects reporting, catalog management, customers, discounts, and fulfillment through shared sample order records that you can replace with your project's data and workflows.

### Getting started

From the dashboard directory:

```bash
npm install
npm run dev
```

### Store workflows

| Feature | Description |
| --- | --- |
| 📈 **Overview and analytics** | Sales, order volume, average order value, units sold, best sellers, category and channel revenue, and inventory alerts. |
| 🛒 **Orders** | Search, filter, paginate, export, create orders, and apply discounts. |
| 🚚 **Fulfillment** | Record payment and move orders through packing, shipping, and delivery. |
| 📦 **Products and inventory** | Create and edit products, unique SKUs, USD prices with cents, illustrations, publication status, stock levels, and restocking. |
| 👥 **Customers** | Profiles, saved addresses, purchase histories, returning-customer segments, and lifetime paid sales. |
| 🏷️ **Discounts** | Percentage codes with an optional minimum order subtotal; activate or pause codes. |
| 🧾 **Invoices and payments** | Financial totals, CSV exports, and downloadable itemized sample invoices. |
| 🎨 **Store settings** | Store name, light/dark theme, compact tables and navigation, card corners, and content width. |
| **Members & Roles** | Team setup and settings, member cards and a sortable table, invitations, CSV import/export, roles, and two permission editor layouts. |
| **Integrations and notifications** | Simulated service connections and saved channel, event, and digest preferences. |

**Quick search:** press `Ctrl+K` on Windows/Linux or `⌘K` on macOS to find pages and orders.

### Try an order from start to finish

1. Create a published product with a price and available stock.
2. Create an order with that product and optionally apply an active discount.
3. Mark the payment as paid before starting fulfillment.
4. Move the order through packing, shipping, and delivery.
5. Review the results in analytics and download its sample invoice.

<details>
<summary><strong>Order, inventory, and discount rules</strong></summary>

- Draft, archived, and out-of-stock products cannot be added to a new order.
- Pending payments must be marked paid before fulfillment.
- Cancelling an unshipped order restores inventory; its payment becomes **Refunded** or **Voided**, as appropriate.
- Discount codes are validated before an order is created.
- Order line prices are captured at checkout and survive later catalog changes.
- Financial metrics count paid, non-cancelled orders.

</details>

### Demo data

| Setting | Behavior |
| --- | --- |
| Currency | All amounts are in USD. |
| Reference date | November 23, 2026, including newly created sample orders. |
| Commerce storage | Browser `localStorage`, under `hlquery-commerce-v1`. |
| Members & Roles | Teams, members, roles, permissions, integrations, and notification preferences persist under `hlquery-members-v1`. |
| API settings | Members & Roles → API keys (`/account/api-keys`); sample keys and webhook configuration persist under `hlquery-demo-api-keys` and `hlquery-demo-webhook`. |
| Previous demo records | Preserved separately from commerce records. |

Changes belong to the browser you use. Clearing its local storage removes locally saved changes.

<details>
<summary><strong>Demo scope</strong></summary>

The demo has no backend, authentication, live storefront, payment processing, email delivery, tax calculation, or shipping integration. Payment, refund, and fulfillment actions change demo records only.

Shipping is free in the example checkout. Downloaded invoices are sample documents.

API key creation, permissions, activation, and revocation affect browser demo records only. Keys prefixed with `demo_hlq_` do not authenticate requests. Webhook settings are saved locally; no events are delivered.

Members & Roles includes Teams Starter, Teams, Team Info, Members Starter, Team Members, Team Members (DataTables), Import Members, Roles, Permissions - Toggler, and Permissions - Check under `/account/members/`. Integrations and Notifications use `/account/integrations` and `/account/notifications`.

Member invitations do not send email. Imported CSV files are read locally and validated before adding any records; use `name,email,role,team` headers with existing role and team names. The Owner role is protected. Permission changes model access rules without enforcing authentication or restricting dashboard pages. Integration and notification controls do not contact services or deliver messages.

</details>

### Development commands

Run these commands from the dashboard directory:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server on port 5174. |
| `npm run build` | Create the production build in `dist/`. |
| `npm run preview` | Preview the build on port 4174. |
| `npm test` | Run Playwright browser tests. |
| `npm run test:ui` | Open the interactive Playwright test interface. |

Install the test browser if needed:

```bash
npx playwright install chromium
```

### Configuration

Set `VITE_LANDING_URL` before building to configure the link back to the public website. See [.env.example](.env.example).

### Related documentation

- 📖 [HLQuery docs](https://docs.hlquery.com/)
- 🌐 [HLQuery website](https://www.hlquery.com)

### Page URLs

Dashboard pages use clean paths, such as `/help`, `/orders`, `/orders/new`,
`/products`, and `/settings`. Navigation supports browser Back/Forward, direct
links, reloads, and opening links in a new tab. Saved hash links (for example,
`/#Help`) are automatically replaced with the corresponding clean path.

Production hosting must serve `index.html` for application paths. Vite development
and preview servers already provide this fallback. With Nginx, use
`try_files $uri $uri/ /index.html;` inside `location /`, as in
[`dashcole-dashboard.nginx`](../etc/deploy/dashcole-dashboard.nginx).
