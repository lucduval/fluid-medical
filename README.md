# Fluid Medical CRM

A modern CRM for Fluid Medical – tracking contacts, leads, appointments, invoices, and the doctor/staff team.

## Tech Stack

- **Next.js 14** (App Router, TypeScript)
- **Convex** – real-time backend & database
- **Clerk** – authentication
- **Tailwind CSS + shadcn/ui** – UI components
- **Recharts** – charts

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Clerk

1. Create a project at [dashboard.clerk.com](https://dashboard.clerk.com)
2. Copy your keys into `.env.local`:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

### 3. Set up Convex

```bash
npx convex dev
```

This will:
- Ask you to log in / create a Convex project
- Generate `convex/_generated/` types
- Start the Convex dev server

Copy the `NEXT_PUBLIC_CONVEX_URL` from the output into `.env.local`.

### 4. Seed the database

Once Convex is running, seed it with the existing patient data:

```bash
npx convex run seed:seedData
```

This imports all ~55 patient records from the original spreadsheet, creates doctor profiles, contacts, appointments, and invoices.

### 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) – you'll be redirected to `/dashboard` after signing in.

## Project Structure

```
app/
  (dashboard)/
    dashboard/       ← KPI cards + charts
    contacts/        ← Patient management
    leads/           ← Lead pipeline
    appointments/    ← Visit log
    invoices/        ← Payment tracking
    doctors/         ← Staff management
  sign-in/
  sign-up/
convex/
  schema.ts          ← Database schema
  contacts.ts        ← CRUD for contacts
  leads.ts           ← CRUD for leads
  appointments.ts    ← CRUD for appointments + stats
  invoices.ts        ← CRUD for invoices
  doctors.ts         ← CRUD for doctors
  seed.ts            ← One-time data import
components/
  sidebar.tsx        ← Navigation sidebar
  providers.tsx      ← Clerk + Convex providers
  service-badge.tsx  ← Coloured service type badge
  page-header.tsx    ← Page title + action slot
```

## Colour Palette

| Token | Value | Usage |
|---|---|---|
| Olive | `#5c6340` | Primary / accent |
| Olive Dark | `#3d4228` | Hover states |
| Ink | `#1a1a1a` | Primary text |
| Cream | `#f8f7f4` | Page background |
| Border | `#e5e3de` | Card/table borders |
