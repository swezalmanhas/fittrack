# FitTrack — AI-Powered Dynamic Gym & Fitness Web App

See [`PLAN.md`](./PLAN.md) for the full subagent architecture graph. This README covers
running the app locally.

## Prerequisites

- **Node.js 20+** (Vite 5 and modern `@nestjs/*` packages require it — Node 16 will fail
  the frontend build with a `crypto.getRandomValues` error)
- **MySQL 8** running locally

## 1. Database

```bash
mysql -u root -p < database/schema.sql
```

This creates the `fitness_app` database and all 8 tables. Seed data (exercises + meals) is
loaded via the backend seed script in step 2 — or you can run `database/seed.sql` directly
with the mysql CLI if you prefer:

```bash
mysql -u root -p fitness_app < database/seed.sql
```

## 2. Backend (NestJS + GraphQL + TypeORM + MySQL)

```bash
cd backend
cp env.example.txt .env       # edit DB_USER / DB_PASSWORD / JWT_SECRET as needed
npm install
npm run seed                  # idempotent: seeds exercises & meals if empty
npm run start:dev
```

The GraphQL playground is at **http://localhost:4000/graphql**. On first boot, TypeORM's
`synchronize: true` (dev-only) will (re)create tables to match the entities if they don't
already exist from `schema.sql`.

Run the business-logic + edge-case test suite (no DB required — these are pure functions):

```bash
npm test
```

## 3. Frontend (React + Vite + Tailwind + Apollo Client)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. It talks to the backend at `http://localhost:4000/graphql`
by default (override with `VITE_GRAPHQL_URL` in a `.env` file if needed).

## Using the app

1. **Sign up** at `/register`.
2. Fill out your **Profile** (age, gender, height, weight, activity level, goal, experience
   level) — saving it recomputes your BMI, calorie targets, and macros, and generates a
   fresh weekly workout split + 7-day diet plan.
3. View everything on the **Dashboard**: stat cards (BMI/BMR/TDEE/target calories/macros),
   the workout schedule table, the diet plan table, and your weight/BMI progress log.
4. Log a new weight entry any time — it appends to `progress_logs`, inserts a new
   `bmi_history` row, and updates `user_metrics.weight`, so every number on the dashboard
   moves accordingly on next load.

## Formulas used (Agent 2 — Business Logic)

| Calculation | Formula | Source |
|---|---|---|
| BMI | `weight(kg) / height(m)^2` | WHO adult BMI classification |
| BMR | Mifflin-St Jeor equation | Mifflin et al., 1990 |
| TDEE | `BMR × activity multiplier` (1.2 – 1.9) | Standard activity-multiplier scale |
| Target calories | `TDEE × 0.8` (lose) / `× 1.0` (maintain) / `× 1.15` (gain) | Standard moderate deficit/surplus |
| Protein | 2.2 / 1.8 / 2.0 g per kg bodyweight (lose/maintain/gain) | ISSN sports-nutrition position stand range |
| Fat | 25% of target calories | Standard 20–30% dietary fat guidance |
| Carbs | Remaining calories after protein + fat | — |

All formulas live in `backend/src/fitness/*.ts` as pure, dependency-free, unit-tested
functions — see `backend/src/fitness/*.spec.ts` (36 unit tests) and
`backend/src/fitness/edge-cases.spec.ts` (66 edge-case tests across extreme
age/height/weight/activity/goal combinations), 102 tests total, all passing.

## Project layout

```
PLAN.md              subagent dependency graph & architecture
database/            MySQL DDL + seed data
backend/              NestJS + GraphQL API
  src/entities/       TypeORM entities (also GraphQL object types, code-first)
  src/fitness/        Agent 2 — pure calculators (BMI, BMR/TDEE, macros, workout, diet)
  src/auth/           JWT register/login
  src/metrics/        updateUserMetrics, getBmiHistory
  src/workout/        generateWorkoutPlan, getWorkoutPlan
  src/diet/           generateDietPlan, getDietPlan
  src/progress/       logProgress, getProgress
  src/dashboard/      getUserDashboard (aggregates everything)
frontend/            React + Vite + Tailwind + Apollo Client
```
