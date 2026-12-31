<div align="center">

# 🛒 Bechedaw.com — Client (Web)

### Community Buy & Sell Marketplace for Pre-Owned Goods

Next.js frontend for Bechedaw.com: buyers browse/search approved listings, pay securely
via Stripe, sellers manage listings & sales, admins run the whole marketplace.
Plus the **Bechedaw Assistant** AI chat (Gemini, server-side).

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![JavaScript](https://img.shields.io/badge/JavaScript-%23F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Better Auth](https://img.shields.io/badge/Better_Auth-312E81?style=for-the-badge)](https://www.better-auth.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

**Live Site:** [bechedawclient.vercel.app](https://bechedawclient.vercel.app) · **Client Repository:** [github.com/miraj-dinajpur/bechedaw_client](https://github.com/miraj-dinajpur/bechedaw_client) · **Server Repository:** [github.com/miraj-dinajpur/bechedaw_server](https://github.com/miraj-dinajpur/bechedaw_server)

<img src="docs/screenshots/browse.jpg" alt="Bechedaw browse listings with filters" width="920">

</div>

---

## 📸 Screenshots

| Homepage | Browse Listings |
|:---:|:---:|
| <img src="docs/screenshots/home.jpg" alt="Bechedaw homepage"> | <img src="docs/screenshots/browse.jpg" alt="Browse listings with search and filters"> |

---

## ✨ Features by Role

| | 👤 Buyer (User) | 🧑‍🍳 Seller (approved only) | 🛡️ Admin |
|---|---|---|---|
| **Discover** | Search + filter (category, condition, location, price range), sort (price/newest/popular), pagination — all server-side | — | — |
| **Buy** | Listing gallery, seller rating, Buy Now → shipping → Stripe Checkout → server-verified payment | Sellers can also buy (My Purchases) | Cannot buy |
| **Dashboard** | Overview (orders/spent/wishlist), My Orders with timeline, cancel pending, mark delivered, receipt print, wishlist, reviews | Overview charts, listing CRUD (pending → admin approval), sales (ship orders), purchases, business profile | Aggregation analytics, users (search/ban/promote), seller applications, listings, categories CRUD, orders/refunds, transactions, reviews moderation |
| **Extras** | Become-a-Seller application (NID upload) | Pending sellers see a status screen instead of listing tools | Feature/unfeature listings |

**Platform-wide:** Better Auth (email/password + Google), Buy/Sell role selection at signup,
`proxy.js` route protection + JWT-verified APIs, in-app notifications (bell), dark/light mode,
toast feedback, skeleton loaders, custom 404 + unauthorized pages, Framer Motion, fully responsive.
**AI:** floating *Bechedaw Assistant* chat → `/api/chat` route → Gemini with **real database
listings only** (never invents products/prices); graceful database fallback when no key is set.

---

## 🔑 Test Credentials (demo accounts, password for all: `Demo123`)

| Role | Email | Notes |
|---|---|---|
| Admin | `admin@bechedaw.demo` | Promoted in DB for demo |
| Seller (approved) | `seller@bechedaw.demo` | Owns the 6 featured demo listings |
| Buyer | `buyer@bechedaw.demo` | Ready to buy |

> To make your **own** admin: sign up normally, then in MongoDB `bechedaw.user`
> set your document's `role: "admin"`. Never commit real `.env` values — the demo
> passwords above are only for the seeded demo database.

**Stripe test card:** `4242 4242 4242 4242` (any future expiry/CVC).

---

## 🛠️ Tech Stack

Next.js 16 (App Router, **JavaScript only**) · React 19 · Tailwind CSS v4 ·
Better Auth (MongoDB adapter + JWT plugin) · Express API via JWT Bearer (JWKS-verified) ·
Stripe Checkout (server-side verify, **no webhook**) · Cloudinary image uploads ·
Framer Motion · Recharts · `@google/genai` (AI assistant)

**npm packages:** `next`, `react`, `react-dom`, `better-auth`, `mongodb`, `stripe`,
`@google/genai`, `tailwindcss`, `@tailwindcss/postcss`, `framer-motion`, `recharts`,
`lucide-react`, `sonner`.

---

## 🚀 Run Locally

Needs the server running first (separate repo, port 8000), then:

```bash
git clone https://github.com/miraj-dinajpur/bechedaw_client.git && cd bechedaw_client
cp .env.local.example .env.local   # fill values (table below)
npm install
npm run dev                        # http://localhost:3000
```

### 🔐 Environment Variables (`.env.local`)

| Variable | Purpose |
|---|---|
| `BETTER_AUTH_URL` | Client origin, e.g. `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | Auth/JWT signing secret (32+ chars, server-side only) |
| `NEXT_PUBLIC_SERVER_URL` | Express server URL (`http://localhost:8000` locally) |
| `SERVER_URL` | Server-side URL used by the AI chat route to fetch real listings |
| `MONGODB_URI` / `MONGODB_DB` | MongoDB for Better Auth (`bechedaw`) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth (optional) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | AI assistant (optional — fallback answers from DB without it) |

---

## 📁 Project Structure

```
src/
├── proxy.js                 # Route protection (session + role redirect)
├── app/
│   ├── lib/                 # auth.js · auth-client.js · api.js · getTokenFromClient.js · server.js · ai/website-context.js
│   ├── components/          # Navbar · Footer · ListingCard · OrderDetailsView · SellerApplicationForm · chatbot/ · seller/ · ui/
│   ├── api/auth/[...all]/   # Better Auth handler
│   ├── api/chat/route.js    # Bechedaw Assistant (Gemini, server-side only)
│   ├── browse/ · listings/[id]/ · categories/ · about/ · contact/ · become-seller/
│   ├── login/ · signup/ · payment-success/ · payment-cancel/ · unauthorized/
│   ├── (dashboard)/dashboard/
│   │   ├── user/            # Overview · Orders(+[id]) · Wishlist · Reviews · Become Seller · Profile
│   │   ├── seller/          # Overview · Listings(+create/edit) · Sales · Purchases · Profile
│   │   └── admin/           # Overview · Users · Sellers · Listings · Categories · Orders · Transactions · Reviews
│   └── page.js              # Homepage
└── app/globals.css
```

---

## 💳 Payment Flow (no webhook, by design)

1. Buyer clicks **Buy Now** on a listing → enters shipping address
2. Server (`/api/payments/create-checkout`) loads the listing price **from MongoDB** — never trusts the client — creates a `pending` order + `pending` payment, then a Stripe Checkout Session with metadata (`orderId`, `buyerId`, `sellerId`, `listingId`)
3. Stripe redirects to `/payment-success?session_id=…`; the page calls `POST /api/payments/checkout-verify` **once** (retry button if it fails)
4. Server re-retrieves the session from Stripe, verifies `complete` + `paid` + owner + amount, then idempotently flips payment `pending → paid`, order → `confirmed`, listing → `sold`, and notifies both sides
5. Cancelled checkout: order stays `pending/unpaid`, login/session untouched, buyer can re-check payment any time from the order page

---

## 🌐 Deployment

| Piece | Platform | Notes |
|---|---|---|
| Client | Vercel | Set all env vars; `BETTER_AUTH_URL` = Vercel domain, then redeploy; add Google redirect `https://<domain>/api/auth/callback/google` |
| Server | Render | `npm start` from the server repo; env: `MONGODB_URI`, `MONGODB_DB=bechedaw`, `CLIENT_URL` = Vercel URL, `STRIPE_SECRET_KEY`, `CLOUDINARY_URL` |

<div align="center">

**Bechedaw.com — good pre-owned goods deserve a second home. ♻️**

</div>
