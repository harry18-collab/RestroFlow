# RestroFlow

RestroFlow is a frontend-only restaurant operations prototype with three distinct portals: Admin, Staff and Customer. Its local demo workspace demonstrates shared orders, kitchen workflows, point of sale, guest QR ordering and owner analytics. Operational, staff, sales and payment data is illustrative; the active menu catalogue contains the 96 items and prices supplied in the printed-menu brief.

## Technology

- React 19 and TypeScript
- Vite 6
- Tailwind CSS 4 with the Vite plugin
- React Router 6 with route-level lazy loading
- Recharts 2 and Lucide React

## Setup

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

Vite prints the local development URL, usually `http://localhost:5173`.

## Commands

```sh
npm run typecheck  # TypeScript project checks
npm run build      # TypeScript checks and optimized production build
npm run preview    # Preview the production build
```

## Routes

| Route | Experience |
| --- | --- |
| `/` | Portal selection landing page |
| `/admin/login` | Admin demo entry |
| `/admin/overview` | Business overview |
| `/admin/orders` | Shared restaurant orders |
| `/admin/menu` | Demo menu management |
| `/admin/sales` | Sales and financial analytics |
| `/admin/tables` | Table and QR availability |
| `/admin/staff` | Demo staff roles and roster |
| `/admin/integrations` | External channel status |
| `/admin/payments` | Demo checkout assumptions |
| `/admin/settings` | Restaurant profile and reset controls |
| `/staff/login` | Staff demo entry and role selection |
| `/staff/dashboard` | Staff operational summary |
| `/staff/orders` | Shared operational order list |
| `/staff/pos` | Point of sale and manual platform-order entry |
| `/staff/kitchen` | Kitchen display and order workflow |
| `/staff/tables` | Staff table view |
| `/staff/profile` | Demo staff profile |
| `/customer/login` | Customer demo entry |
| `/customer/dashboard` | Customer portal home |
| `/customer/menu` | Sample table selection |
| `/customer/orders` | Current-session order history and tracking links |
| `/customer/profile` | Demo customer profile and loyalty placeholder |
| `/menu/:restaurantSlug/:tableId` | Public QR menu, cart, simulated checkout and tracking; login not required |

Legacy `/pos` and `/kitchen` links redirect to the Staff portal. Protected portal screens use a browser-session demo identity, not real authentication.

## Demo data and limitations

The sample workspace retains its existing demo restaurant identity and has 24 demo tables, sample staff, operational tickets and historical sales fixtures. Its active INR menu contains the supplied 96-item catalogue across 16 categories. Admin and Staff workspaces include a reset action that restores sample orders, menu, pricing, tables, staff and restaurant details. Changes otherwise stay in browser memory for the current page session.

Online checkout is simulated and never processes money. Cash, UPI and Card selections are recorded as demo data only. Zomato and Swiggy tickets can be entered manually; there are no live platform connections. Analytics use completed demo orders and estimated food costs and platform commissions. Cancelling an order does not automatically alter payment status or issue a refund.

The prototype has no backend, database, durable history, authentication provider, tenant access controls, payment gateway or external service integration. The selected role only changes demo navigation and does not provide security. Do not use it for real restaurant transactions or credentials.

## Future backend plan

The current typed React contexts can later be backed by tenant-scoped API services for restaurants, catalog, tables and orders. A production rollout also needs server-side role authorization, durable audit records, validated pricing and order transitions, payment-provider flows and webhooks, and approved delivery-platform integrations.
