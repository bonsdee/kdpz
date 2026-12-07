# KD Pocket Zone — card shop website + admin dashboard

An online store for Pokémon booster packs, single cards and bundles, with an admin
dashboard to add products, manage stock, handle orders and watch sales.

The logo’s speech bubble gives the shop its catchphrase — **“Gotcha!”** — which is used in the
hero and on the order confirmation. The admin dashboard is called **KDPZ Hub**.

```
kd-pocket-zone/
├── backend/    Spring Boot 3 (Java 21) REST API — products, orders, stock, sales stats
└── frontend/   React 18 + Vite (JavaScript) — storefront and admin in the "Light Holo" design
```

---

## Run it on your computer

You need **Java 21** and **Node.js 18 or newer**. Maven is not needed — the backend
comes with a wrapper (`mvnw`) that downloads it the first time.

### 1. Start the API (terminal 1)

```bash
cd backend
./mvnw spring-boot:run          # Windows: mvnw.cmd spring-boot:run
```

The API starts on http://localhost:8080. On the first run it creates a database in
`backend/data/` and fills it with **sample products and orders** so every page has
something to show.

### 2. Start the website (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** for the shop and **http://localhost:5173/admin** for the dashboard.

**Admin login:** `admin` / `changeme` — change it before going live (see below).

---

## What you can do

**Customers**
- Browse singles, sealed packs, bundles and accessories; search by name, set or card number (⌘K / Ctrl+K)
- See each card's price next to its market price ("₱200 under market")
- Top movers (1D / 7D / 30D) and two price indexes on the home page
- Cart (kept in the browser), checkout, order confirmation, order tracking with order number + email

**You (admin)**
- Dashboard: revenue, orders, units sold, average order, gross margin, inventory value vs market,
  revenue per day, running-low list, top sellers, recent orders
- **Reprice suggestions:** cards priced 5%+ away from market, with a suggested price — apply one or all
- Products: add / edit with photo upload, quick +/− stock, cost price (private, used for margin),
  market price (each change is saved to price history), featured on home page, hide from shop
- Orders: filter by status, see items and customer details, move through
  *Awaiting payment → Paid → Packing → Shipped → Completed*, add a courier tracking number.
  **Cancelling an order puts its items back in stock.**

### How payments work
Checkout creates the order as **Awaiting payment** and takes the items out of stock so nobody
else can buy them. The customer pays you by GCash / bank transfer / COD (instructions are on the
confirmation page), and you mark the order **Paid** in the admin. There's no card payment gateway
yet — PayMongo or Xendit can be added later.

---

## Fill in your details

Text in `[square brackets]` is a placeholder. Edit **`frontend/src/config.js`**:

| What | Where |
|---|---|
| Shop email, Facebook page, rating, orders shipped | `SHOP` |
| Payment methods offered at checkout | `PAYMENT_METHODS` |
| Payment instructions after ordering (your GCash number etc.) | `PAYMENT_INSTRUCTIONS` |
| Weekly market note on the home page | `WEEKLY_BRIEF` |
| FAQ questions and answers | `FAQ` |

Also check the "Sell to us" text and store-credit bonus in `frontend/src/pages/Home.jsx`.

Colors and fonts are all at the top of `frontend/src/styles.css`.

---

## Settings (backend)

Set these as environment variables (or edit `backend/src/main/resources/application.yml`):

| Variable | Default | What it does |
|---|---|---|
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | `admin` / `changeme` | Admin login — **change the password** |
| `SEED_DEMO_DATA` | `true` | Fill an empty database with sample data. Set `false` for your real shop |
| `SHIPPING_FLAT_FEE` | `0` | Shipping fee added to every order, e.g. `150` |
| `SHIPPING_FREE_OVER` | `0` | Free shipping at or above this subtotal, e.g. `2000` (`0` = never) |
| `CORS_ORIGINS` | `http://localhost:5173` | Website address(es) allowed to call the API, comma-separated |
| `UPLOAD_DIR` | `./uploads` | Where product photos are saved |
| `SHOP_TIMEZONE` | `Asia/Manila` | Used to group sales by day |

Repricing rules (`app.pricing` in `application.yml`): suggested price = **97% of market**, rounded
to ₱10 (₱50 above ₱1,000); cards are flagged when **5%+** away from market.

**Start fresh with your own products:** stop the API, delete `backend/data/`, start it with
`SEED_DEMO_DATA=false`.

---

## Going live

1. **Database:** the default H2 database is a file — fine for testing. For the real shop use PostgreSQL:
   ```bash
   DB_URL=jdbc:postgresql://HOST:5432/kdpz DB_USERNAME=... DB_PASSWORD=... \
   java -jar target/kd-pocket-zone-api-0.1.0.jar --spring.profiles.active=postgres
   ```
   Build the jar with `./mvnw package`.
2. **Admin password:** set `ADMIN_PASSWORD`, and only serve the site over **HTTPS** —
   the admin login is sent with every request.
3. **Website:** `cd frontend && npm run build` produces static files in `frontend/dist/`
   (any static host works: Netlify, Vercel, Render, Nginx). If the API is on another domain,
   build with `VITE_API_URL=https://api.yourshop.com npm run build` and set `CORS_ORIGINS`
   on the API to your website's address. Your host must send all paths to `index.html`
   (single-page app routing).
4. **Photos:** keep `UPLOAD_DIR` on a disk that survives restarts (or move photos to cloud storage later).

---

## API reference

Public:

| Method | Path | |
|---|---|---|
| GET | `/api/products?type=&q=&featured=&sort=` | `type`: PACK, SINGLE, BUNDLE, ACCESSORY · `sort`: newest, price_asc, price_desc, name |
| GET | `/api/products/{id}` | |
| POST | `/api/orders` | Checkout — `{customerName, email, phone, shippingAddress, paymentMethod, notes, items:[{productId, quantity}]}` |
| GET | `/api/orders/track?number=&email=` | Customer order lookup |
| GET | `/api/market/movers?range=7D&limit=6` | `range`: 1D, 7D, 30D |
| GET | `/api/market/indexes` | Chase 20 and Sealed 10 indexes with 30-day series |

Admin (HTTP Basic login):

| Method | Path | |
|---|---|---|
| GET | `/api/admin/dashboard?days=7` | All dashboard numbers |
| GET/POST | `/api/admin/products` | List / create |
| GET/PUT/DELETE | `/api/admin/products/{id}` | Delete hides the product instead if it has orders |
| PATCH | `/api/admin/products/{id}/stock` | `{delta: 5}` or `{delta: -1}` |
| POST | `/api/admin/products/{id}/market-price` | `{marketPrice: 6800}` — saved to history |
| GET | `/api/admin/products/{id}/price-history` | |
| GET | `/api/admin/products/reprice-suggestions` | |
| POST | `/api/admin/products/{id}/apply-suggested-price` | |
| POST | `/api/admin/products/apply-suggested-prices` | Apply all |
| GET | `/api/admin/orders?status=` | |
| PATCH | `/api/admin/orders/{id}/status` | `{status: "SHIPPED", trackingNumber: "..."}` |
| POST | `/api/admin/uploads` | Multipart `file` (JPG/PNG/WEBP/GIF, max 5 MB) → `{url}` |

Run the backend tests with `./mvnw test`.
# kdpz
