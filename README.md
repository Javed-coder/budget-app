# 💰 Javed's Budget App

A React Native (Expo) personal budget tracker that syncs between your phone and PC in real time using Supabase.

---

## How Your Data is Saved & Synced

| Where | What |
|---|---|
| **Supabase (cloud)** | Every transaction, bill, income source saved instantly |
| **Your phone (offline cache)** | App works without internet, syncs when connected |
| **Your PC** | Open the same app (web or Expo Go), login with same account = same data |

---

## Setup (One Time — ~15 minutes)

### Step 1 — Install tools

```bash
# Install Node.js first: https://nodejs.org (download LTS)
# Then install Expo CLI:
npm install -g expo-cli eas-cli
```

### Step 2 — Clone your repo and install dependencies

```bash
git clone https://github.com/Javed-coder/budget-app.git
cd budget-app
npm install
```

### Step 3 — Create your free Supabase database

1. Go to **https://supabase.com** → Sign up (free)
2. Click **New Project** → name it `budget-app` → choose a password → Create
3. Wait ~2 minutes for it to start
4. Go to **SQL Editor** → **New Query** → paste the entire contents of `supabase/schema.sql` → click **Run**
5. Go to **Project Settings** → **API**
6. Copy your **Project URL** and **anon public key**

### Step 4 — Add your Supabase keys

```bash
# In the budget-app folder, create a .env file:
cp .env.example .env
```

Open `.env` and fill in your keys:
```
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 5 — Run the app

```bash
npx expo start
```

You'll see a QR code. Options:
- **On your phone**: Download **Expo Go** from App Store / Play Store → scan the QR code
- **On your PC**: Press `w` in the terminal to open in browser

### Step 6 — Create your account

- Open the app → tap **Sign up** → enter your email & password
- Use the **same email/password** on every device to sync your data

---

## Running on Phone vs PC

| Device | How |
|---|---|
| iPhone / Android | Expo Go app → scan QR code from `npx expo start` |
| PC (browser) | Press `w` in terminal after `npx expo start` |
| PC (desktop app) | Later: `eas build` to create installable versions |

---

## Building a Real App (Optional — later)

To get a proper `.apk` (Android) or `.ipa` (iOS) file:

```bash
# Android APK
eas build --platform android --profile preview

# iOS (needs Apple Developer account $99/year)
eas build --platform ios
```

---

## Project Structure

```
budget-app/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx        ← Home / Dashboard
│   │   ├── expenses.tsx     ← All transactions
│   │   ├── categories.tsx   ← Budget per category
│   │   ├── money.tsx        ← Income sources + bills
│   │   └── settings.tsx     ← Settings + sign out
│   ├── login.tsx            ← Login / signup
│   └── _layout.tsx          ← Root layout
├── components/
│   ├── UI.tsx               ← Shared components
│   └── AddEntrySheet.tsx    ← Add expense/income modal
├── lib/
│   ├── constants.ts         ← Bills, categories, colors
│   ├── supabase.ts          ← Supabase client
│   ├── types.ts             ← TypeScript types
│   ├── useStore.ts          ← All data logic + sync
│   └── StoreContext.tsx     ← Global state
└── supabase/
    └── schema.sql           ← Database setup (run once)
```
