# Full Stack React Native Course - Build Welth (Full Stack App for IOS and Android)

A full-stack budgeting app for iOS and Android built with Expo and Supabase — track accounts and transactions, set a monthly budget, and log expenses by typing, scanning a receipt, or just speaking to it.

## Features

- **Accounts** — multiple accounts (cash, bank, credit card, savings) with a default account and running balances
- **Transactions** — income/expense tracking with categories, search, filters, and daily income vs. expense charts
- **AI receipt scanning** — snap or pick a photo of a receipt and let Gemini extract the amount, category, and description
- **AI voice entry** — describe a transaction out loud ("I spent 400 on groceries yesterday") and have it transcribed and parsed automatically
- **Monthly budget** — set a budget and track spend against it on the dashboard
- **CSV export** — export recent transactions to CSV and share them from the Transactions screen
- **AI assistant** — ask questions about your spending
- **Onboarding** — first-run currency and starting balance setup

## Tech stack

- [Expo](https://docs.expo.dev/versions/v54.0.0/) (SDK 54) + Expo Router
- [Clerk](https://clerk.com/) for authentication
- [Supabase](https://supabase.com/) (Postgres + Row Level Security) as the backend, authenticated via Clerk's native third-party auth integration (no Supabase JWT template needed)
- [Google Gemini](https://ai.google.dev/) for receipt/voice extraction
- NativeWind (Tailwind for React Native)
- Zustand
- TanStack Query
- React Hook Form + ZOD

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Add a `.env` file in the project root with:

   ```
   EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=
   EXPO_PUBLIC_SUPABASE_URL=
   EXPO_PUBLIC_SUPABASE_KEY=
   EXPO_PUBLIC_GEMINI_API_KEY=
   ```

3. In your Supabase project, add Clerk as a **Third-Party Auth** provider (Authentication → Sign In / Providers → Clerk) so `auth.jwt()->>'sub'` resolves to the Clerk user id — this app does not use the legacy Supabase JWT template approach.

4. Run the Supabase queries below to set up the schema.

5. Start the app

   ```bash
   npx expo start -c
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

## Supabase Queries

### Users Table

```sql
create table users (
  clerk_id text primary key,
  email text not null,
  name text,
  image_url text,
  currency text, -- null until the user completes onboarding
  created_at timestamp with time zone default now()
);
```

### Users RLS Policies

```sql
alter table users enable row level security;

create policy "Users can insert own row"
on users for insert
with check (clerk_id = auth.jwt()->>'sub');

create policy "Users can read own row"
on users for select
using (clerk_id = auth.jwt()->>'sub');

create policy "Users can update own row"
on users for update
using (clerk_id = auth.jwt()->>'sub');
```

### Accounts Table

```sql
create table accounts (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  name text not null,
  type text not null, -- 'CASH' | 'BANK' | 'CREDIT_CARD' | 'SAVINGS'
  balance numeric not null default 0,
  is_default boolean not null default false,
  created_at timestamp with time zone default now()
);
```

### Accounts RLS Policies

```sql
alter table accounts enable row level security;

create policy "Users can manage own accounts"
on accounts for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');
```

### Transactions Table

```sql
create table transactions (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  account_id uuid not null references accounts(id) on delete cascade,
  type text not null, -- 'INCOME' | 'EXPENSE'
  amount numeric not null,
  category text not null,
  description text,
  date timestamp with time zone not null default now(),
  status text not null default 'COMPLETED',
  input_method text not null default 'MANUAL', -- 'MANUAL' | 'RECEIPT_SCAN' | 'VOICE' | 'PDF_IMPORT'
  receipt_url text,
  voice_transcript text,
  is_flagged boolean not null default false,
  flag_reason text,
  is_recurring boolean not null default false,
  recurring_interval text, -- 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'
  next_recurring_date timestamp with time zone,
  last_processed timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
```

### Transactions RLS Policies

```sql
alter table transactions enable row level security;

create policy "Users can manage own transactions"
on transactions for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');
```

### Budgets Table

```sql
-- One budget per user (simple monthly budget, no per-category breakdown)
create table budgets (
  id uuid default gen_random_uuid() primary key,
  user_id text not null unique references users(clerk_id) on delete cascade,
  amount numeric not null,
  last_alert_sent timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
```

### Budgets RLS Policies

```sql
alter table budgets enable row level security;

create policy "Users can manage own budget"
on budgets for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');
```
