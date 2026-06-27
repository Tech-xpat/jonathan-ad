# Jonathan Roumie — Admin Panel

Private admin dashboard for [jonathanroumie.site](https://www.jonathanroumie.site).

Built with **Next.js 14 (App Router)** · **Firebase** · **Tailwind CSS** · **TypeScript**

---

## Features

| Module | What it does |
|---|---|
| **Dashboard** | Stats overview — total users, fan cards sold, pending orders, revenue |
| **Users** | View, search, ban/unban, and delete registered users |
| **Fan Cards** | View all orders, filter by status, approve or reject pending payments |
| **Card Settings** | Set fan card price (USD), enable/disable crypto or bank payments, configure BTC / ETH / USDT wallet addresses |
| **Support Numbers** | Add/remove/toggle WhatsApp and phone numbers shown to fans on the site |

---

## Setup

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/jonathan-admin.git
cd jonathan-admin
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```env
# Firebase (same project as jonathanroumie.site)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Comma-separated list of authorised admin Google emails
NEXT_PUBLIC_ADMIN_EMAILS=admin@jonathanroumie.com,you@gmail.com

# Optional: Firebase Admin SDK (for server actions)
# Generate from Firebase Console → Project Settings → Service Accounts
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```

### 3. Firestore collections

Make sure your Firebase project has these Firestore collections:

| Collection | Purpose |
|---|---|
| `users` | One doc per user (uid as doc ID) |
| `fanCardOrders` | One doc per fan card order |
| `siteConfig` | `fanCardSettings` doc with price + wallet addresses |
| `supportNumbers` | One doc per support number |

Deploy the security rules:

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/login`.

Sign in with your authorised Google account. Non-admin accounts are rejected immediately.

---

## Deploy to Vercel

```bash
vercel --prod
```

Add all env variables from `.env.local` in the Vercel project dashboard under **Settings → Environment Variables**.

---

## Firestore data shapes

### `users/{uid}`
```json
{
  "uid": "abc123",
  "email": "fan@email.com",
  "displayName": "Jane Doe",
  "photoURL": "https://...",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "banned": false,
  "fanCardCount": 1
}
```

### `fanCardOrders/{id}`
```json
{
  "userId": "abc123",
  "userName": "Jane Doe",
  "userEmail": "fan@email.com",
  "cardName": "JANE DOE",
  "cardNumber": "JR-074565",
  "paymentMethod": "crypto",
  "cryptoCurrency": "USDT",
  "txHash": "0x...",
  "amountPaid": 25.00,
  "currency": "USD",
  "status": "pending",
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

### `siteConfig/fanCardSettings`
```json
{
  "priceUSD": 25,
  "btcAddress": "bc1q...",
  "ethAddress": "0x...",
  "usdtAddress": "TXxx...",
  "usdtNetwork": "TRC20",
  "enableCrypto": true,
  "enableTraditional": false,
  "traditionalInstructions": ""
}
```

### `supportNumbers/{id}`
```json
{
  "label": "WhatsApp Support",
  "number": "+2348012345678",
  "type": "whatsapp",
  "active": true,
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

---

## Tech Stack

- [Next.js 14](https://nextjs.org) — App Router
- [Firebase](https://firebase.google.com) — Auth + Firestore
- [Tailwind CSS](https://tailwindcss.com)
- [Lucide React](https://lucide.dev)
- [Vercel](https://vercel.com) — Hosting

---

*Built by Empire Digitals Worldwide*
