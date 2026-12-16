# Nemo

An Android-first AI personal finance companion. Hackathon prototype.

```
nemo/
  docker-compose.yml   local PostgreSQL
  server/              Node + Express + TypeScript API (auth, data, AI, money maths)
  mobile/              Expo + React Native + TypeScript app
```

## Getting started

```bash
docker compose up -d          # PostgreSQL on :5432
cd server && npm install
cp .env.example .env          # then edit JWT_SECRET
npx prisma migrate dev --name init
npm run dev                   # API on http://127.0.0.1:4000

cd ../mobile && npm install
npx expo start                # press "a" for an Android emulator
```

## Money rules

These are the rules the whole product follows. They live in
`server/src/services/money.service.ts` and are covered by unit tests.

- Money is stored as **integer paise**. It is formatted as INR **only in the UI**.
- All calculations happen in that one backend service. The AI never invents a
  figure; it only explains numbers we send it.
- Month totals use **confirmed** transactions only.
- If a month has no income (or no expense) transactions, the onboarding figure
  is used instead and labelled **Estimate**. Estimates and actuals are never
  added together.
- Available balance = income − expenses − goal contributions this month. If any
  input was an estimate, the result is labelled **Estimate**.
- Frequency to monthly: weekly × 52/12, fortnightly × 26/12, yearly ÷ 12.

## Expense categories (fixed)

Housing, Groceries, Transportation, Utilities, Shopping, Entertainment,
Subscriptions, Healthcare, Debt Repayment, Other.

## Design system

Reference images were not available, so `mobile/src/theme/` holds the UI kit.
It defines colour, type, spacing and radius tokens plus the shared components
in `mobile/src/components/`. Swapping in the real kit means editing that one
folder.

## Conventions

- Screens only show UI. Fetching lives in hooks, HTTP calls in `services/`,
  maths in the backend service.
- Every screen has loading, empty, error and success states, safe areas,
  keyboard handling and 48dp touch targets.
- Every database query is filtered by the logged-in user id.
- Secrets stay in `.env`, which is git-ignored.
