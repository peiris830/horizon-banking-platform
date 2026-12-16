# Horizon Banking Platform

Horizon is a personal banking dashboard built with Next.js and the App Router. The goal is a single place to see linked bank accounts, balances and transactions, and to move money between accounts.

## Status

This is an early work in progress. Today the app has:

- **Home dashboard** (`/`): a greeting header and a total-balance card with an animated balance counter and a doughnut chart of balances per bank. The data is hard-coded for now.
- **Auth routes** (`/sign-in`, `/sign-up`): route groups and layouts are in place, but the pages are still empty.
- **Shared types and helpers**: TypeScript types for users, accounts, banks and transactions (`types/index.d.ts`) and utilities for formatting amounts and dates, building URL queries and grouping transactions by category (`lib/utils.ts`).

Not built yet: authentication, the sidebar navigation, real bank data, transaction history and transfers. The types and constants are laid out for a bank-data API and a backend database, but no integration code exists yet.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router) with React 19 and TypeScript
- Tailwind CSS 3 with `tailwindcss-animate`, plus `clsx`, `tailwind-merge` and `class-variance-authority` for styling helpers
- Chart.js with `react-chartjs-2` for charts
- `react-countup` for the animated balance
- `query-string` for URL query handling
- `next/font` for the Inter and IBM Plex Serif fonts

## Getting started

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Scripts

| Command         | What it does                          |
| --------------- | ------------------------------------- |
| `npm run dev`   | Starts the development server         |
| `npm run build` | Builds the app for production         |
| `npm start`     | Serves the production build           |
| `npm run lint`  | Runs ESLint (Next.js Core Web Vitals) |

## Project structure

```
app/
  (root)/        Signed-in area: home dashboard and its layout
  (auth)/        Sign-in and sign-up routes and their layout
  layout.tsx     Root layout, fonts and metadata
  globals.css    Tailwind layers and shared component classes
components/      UI components (header box, balance card, chart, counter, sidebar)
constants/       Sidebar links and sandbox test data
lib/utils.ts     Formatting and helper functions
types/           Shared TypeScript type declarations
public/icons/    SVG icons and images
```
