# MARKET — Premium oglasi Srbija

> Minimalistički marketplace za knjige, stripove, satove, antikvitete i kolekcionarske predmete.

---

## 🚀 Pokretanje lokalno (korak po korak)

### 1. Instaliraj Node.js

Potreban je Node.js 18+. Proveri verziju:
```bash
node --version
```

### 2. Kloniraj/kopiraj projekat

```bash
cd market
npm install
```

### 3. Podesi Supabase

#### a) Kreiraj projekat na https://supabase.com

- Klikni "New project"
- Zapamti lozinku i region (izaberi EU - Frankfurt)

#### b) Nađi API ključeve

- Idi na: **Settings → API**
- Kopiraj:
  - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
  - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

#### c) Pokreni SQL schema

U **Supabase → SQL Editor** pokreni redom:

```sql
-- 1. Kopiraj i pokreni sadržaj: supabase/schema.sql
-- 2. Kopiraj i pokreni sadržaj: supabase/functions.sql
```

#### d) Podesi Google OAuth (opciono, za Google login)

- Idi na: **Authentication → Providers → Google**
- Uključi Google provider
- Dodaj OAuth credentials (kreiraš na https://console.cloud.google.com)
- Authorized redirect URI: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`

### 4. Kreiraj .env.local fajl

```bash
cp .env.example .env.local
```

Otvori `.env.local` i popuni:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Pokreni development server

```bash
npm run dev
```

Otvori http://localhost:3000 🎉

---

## 🌱 Seed podaci (testni oglasi)

1. Registruj se na sajtu
2. U **Supabase → Authentication → Users** nađi tvoj UUID
3. Otvori `supabase/seed.sql`
4. Zameni `'YOUR_USER_ID'` sa tvojim UUID-om
5. Pokreni u SQL editoru

Da postaneš admin:
```sql
UPDATE public.profiles SET is_admin = TRUE WHERE id = 'YOUR_UUID';
```

---

## ☁️ Deploy na Vercel

### Opcija A: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel
```

### Opcija B: GitHub + Vercel (preporučeno)

1. Push kod na GitHub repozitorijum
2. Idi na https://vercel.com/new
3. Importuj GitHub repo
4. Dodaj environment variables (iste kao .env.local)
5. Klikni **Deploy** ✓

### Podesi Supabase za produkciju

U **Supabase → Authentication → URL Configuration**:
- Site URL: `https://your-domain.vercel.app`
- Redirect URLs: `https://your-domain.vercel.app/auth/callback`

---

## 📁 Struktura projekta

```
market/
├── app/
│   ├── page.tsx              # Početna strana
│   ├── HomeSearch.tsx        # Hero search komponenta
│   ├── auth/
│   │   ├── login/page.tsx    # Prijava
│   │   ├── register/page.tsx # Registracija
│   │   └── callback/route.ts # OAuth callback
│   ├── listings/
│   │   ├── new/page.tsx      # Novi oglas
│   │   └── [id]/
│   │       ├── page.tsx      # Detalji oglasa
│   │       ├── edit/page.tsx # Uređivanje
│   │       ├── ImageGallery.tsx
│   │       ├── ListingActions.tsx
│   │       └── ContactSeller.tsx
│   ├── search/
│   │   ├── page.tsx          # Pretraga + filteri
│   │   └── SearchFilters.tsx
│   ├── profile/
│   │   ├── page.tsx          # Moj profil
│   │   ├── ProfileEditor.tsx
│   │   └── [id]/page.tsx     # Javni profil
│   ├── messages/
│   │   ├── page.tsx          # Inbox
│   │   └── MessagesClient.tsx # Real-time chat
│   └── admin/
│       ├── page.tsx          # Admin panel
│       └── AdminActions.tsx
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── MainLayout.tsx
│   └── listings/
│       ├── ListingCard.tsx
│       ├── ListingGrid.tsx
│       └── ImageUpload.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts         # Browser client
│   │   ├── server.ts         # Server client
│   │   └── middleware.ts     # Session refresh
│   ├── types.ts              # TypeScript tipovi
│   └── utils.ts              # Pomoćne funkcije
├── supabase/
│   ├── schema.sql            # Baza podataka
│   ├── functions.sql         # SQL funkcije
│   └── seed.sql              # Test podaci
├── middleware.ts             # Route zaštita
└── .env.example
```

---

## 🛠 Tech stack

| Tehnologija | Uloga |
|------------|-------|
| Next.js 14 (App Router) | Framework |
| React 18 | UI |
| Tailwind CSS | Stilizovanje |
| Supabase | Baza + Auth + Storage + Real-time |
| Vercel | Hosting |
| TypeScript | Tipovi |

---

## ✨ Funkcionalnosti

- ✅ Email + Google autentifikacija
- ✅ Kreiranje, uređivanje, brisanje oglasa
- ✅ Upload slika (Supabase Storage)
- ✅ Pretraga i filteri (kategorija, cena, grad)
- ✅ Real-time chat između korisnika
- ✅ Admin panel (istaknuti oglasi, brisanje)
- ✅ Mobile-first responsive dizajn
- ✅ SEO optimizovano
- ✅ Sticky navbar, lightbox galerija
- ✅ Brojač pregleda oglasa
