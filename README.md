# Horizon Banking Platform

Horizon is a personal banking dashboard built with Next.js and the App Router. The goal is a single place to see linked bank accounts, balances and transactions, and to move money between accounts.

## Status

This is a work in progress. Today the app has:

- **Accounts**: sign up, sign in and sign out with email and password (`/sign-up`, `/sign-in`), using Better Auth with sessions stored in Postgres. Forms are validated in the browser and again on the server, and sign-in and sign-up attempts are rate-limited.
- **Try the demo**: a button on the sign-in page creates a throwaway account and signs the visitor straight in. Demo accounts are limited to 60 an hour and are deleted, with their data, after 24 hours.
- **App shell**: a desktop sidebar with the active page highlighted, a slide-out menu on mobile, and the signed-in user with a sign-out button. Pages show a loading skeleton while data loads, a friendly error screen with **Try again** if something fails, and a branded page-not-found screen.
- **Bank connections** (Plaid sandbox): **Connect a bank** on My Banks opens Plaid Link. Plaid's access tokens are encrypted (AES-256-GCM) before they are stored and never reach the browser. Banks can be disconnected again.
- **Home dashboard** (`/`): a greeting, a total-balance card with an animated counter and a doughnut chart, the five most recent transactions and transfers, and a spending summary for the last 30 days (money in, money out and the top categories). Only cash (depository) accounts count towards the total, and transfers and card or loan payments don't count as spending.
- **My Banks** (`/my-banks`): each account as a card with its balances, plus the list of connected banks.
- **Transaction History** (`/transaction-history`): the last 90 days of transactions per account, with category and status badges and pagination.
- **Transfer Funds** (`/payment-transfer`): send a simulated transfer to another Horizon user by email, with a review step before sending. The server checks account ownership, the amount (up to $10,000 and no more than what's left to send), the recipient and a rate limit, and a repeated submit can't send twice. Sent and received transfers appear on this page and in Transaction History. No real money moves and bank balances don't change.

Users who haven't linked a bank see clearly labelled demo accounts and transactions.

Signed-out visitors are sent to `/sign-in`, and signed-in users are sent from the sign-in and sign-up pages to the dashboard.

Ideas for later: real money movement (for example Dwolla's sandbox), email verification and a custom domain.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router) with React 19 and TypeScript
- Tailwind CSS 3 with `tailwindcss-animate`, plus `clsx` and `tailwind-merge` for styling helpers
- Chart.js with `react-chartjs-2` for charts
- `react-countup` for the animated balance
- `next/font` for the Inter and IBM Plex Serif fonts
- [Better Auth](https://www.better-auth.com/) for authentication
- [Neon](https://neon.com/) Postgres with [Drizzle ORM](https://orm.drizzle.team/) and Drizzle Kit for migrations
- `react-hook-form` and `zod` for forms and validation
- [Vitest](https://vitest.dev/) for unit tests, run in CI with lint, type-check and build
- [Plaid](https://plaid.com/docs/) (sandbox) with `react-plaid-link` for bank connections

## Getting started

You need Node.js 20.9 or newer and a Postgres database (a free [Neon](https://neon.com/) project works).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file and fill it in:

   ```bash
   cp .env.example .env.local
   ```

   - `DATABASE_URL`: your Neon connection string (Neon console, your project, **Connect**).
   - `BETTER_AUTH_SECRET`: a random secret, for example from `openssl rand -base64 32`.
   - `BETTER_AUTH_URL`: `http://localhost:3000` for local development.
   - `PLAID_CLIENT_ID` and `PLAID_SECRET`: from a free [Plaid](https://dashboard.plaid.com/) account (**Developers**, **Keys**; use the Sandbox secret). Keep `PLAID_ENV=sandbox`.
   - `ENCRYPTION_KEY`: 32 random bytes, base64, for example from `openssl rand -base64 32`. It encrypts stored Plaid tokens, so keep it stable: changing it makes existing bank connections unreadable.

   `.env.local` is ignored by git. Never commit real values.

3. Create the database tables:

   ```bash
   npm run db:migrate
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

Then open http://localhost:3000 and create an account at `/sign-up`.

To link a test bank, open My Banks, choose **Connect a bank**, pick any bank (for example "First Platypus Bank") and sign in with Plaid's sandbox login: username `user_good`, password `pass_good`.

## Scripts

| Command         | What it does                          |
| --------------- | ------------------------------------- |
| `npm run dev`   | Starts the development server         |
| `npm run build` | Builds the app for production         |
| `npm start`     | Serves the production build           |
| `npm run lint`  | Runs ESLint (Next.js Core Web Vitals) |
| `npm test`      | Runs the unit tests (Vitest)          |
| `npm run db:generate` | Generates a SQL migration after changing `lib/db/schema.ts` |
| `npm run db:migrate`  | Applies pending migrations to the database in `DATABASE_URL` |

## Project structure

```
app/
  (root)/        Signed-in area: home, My Banks, Transaction History, Transfer Funds and their layout
  (auth)/        Sign-in and sign-up pages and their layout
  api/auth/      Better Auth API route
  layout.tsx     Root layout, fonts and metadata
  globals.css    Tailwind layers and shared component classes
components/      UI components (sidebar, mobile nav, auth form, bank cards, tables, Plaid Link, transfer form)
constants/       Sidebar links, category styles and demo data
drizzle/         SQL migrations generated by Drizzle Kit
lib/
  auth.ts        Better Auth server config
  auth-client.ts Better Auth browser client
  plaid.ts       Plaid API client (server only)
  crypto.ts      Encrypts and decrypts stored Plaid tokens
  actions/       Server actions (connect and disconnect banks, send transfers)
  data/          Where pages get accounts, transactions and transfers
  session.ts     Gets the signed-in user in server components
  db/            Drizzle schema and database client
  validation/    Zod schemas shared by forms and the server
  utils.ts       Formatting and helper functions
types/           Shared TypeScript type declarations
public/icons/    SVG icons and images
```
