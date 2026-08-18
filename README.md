# Brilliant Stars

A small Next.js + TypeScript app demonstrating role-scoped access to child
records for a daycare-style system, with PostgreSQL and Better Auth.

- **Center Manager** — can see every child at their own center, and nothing
  from any other center.
- **Parent** — can see only their own child, never any other child, even by
  guessing/changing the id in the URL.


## Stack

- Next.js (App Router) + TypeScript
- PostgreSQL via Prisma (7.x, using the `@prisma/adapter-pg` driver adapter)
- Better Auth for email/password authentication and sessions
- Vitest for automated tests

## Setup

1. **Start Postgres** (requires Docker Desktop running):

   ```bash
   npm run db:up
   ```

   Or point `DATABASE_URL` in `.env` at any Postgres instance you already have.

2. **Install dependencies** (already done if you're reading this after cloning
   into a working tree with `node_modules` present):

   ```bash
   npm install
   ```

3. **Run migrations**:

   ```bash
   npm run db:migrate
   ```

4. **Seed demo data** — 2 centers, 4 children (2 per center), 2 center
   managers, and 4 parents:

   ```bash
   npm run db:seed
   ```

   All seeded accounts share the password `Password123!`:

   | Account | Email | Sees |
   |---|---|---|
   | Center A manager | `manager.sunrise@brilliantstars.test` | All children at Sunrise Center |
   | Center B manager | `manager.addis@brilliantstars.test` | All children at Addis Street Center |
   | Parent | `parent.muluken@brilliantstars.test` | Muluken Demas only (Sunrise) |
   | Parent | `parent.abebe@brilliantstars.test` | Abebe Kebede only (Sunrise) |
   | Parent | `parent.roza@brilliantstars.test` | Roza Assefa only (Addis Street) |
   | Parent | `parent.helen@brilliantstars.test` | Helen Gedi only (Addis Street) |

5. **Run the app**:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) and sign in as any of
   the accounts above.
