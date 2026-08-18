# FitTrack — AI-Powered Dynamic Gym & Fitness Web App

See [`PLAN.md`](./PLAN.md) for the full 10-subagent orchestration graph — including the
live debugging record of real bugs found and fixed while wiring the stack together. This
README covers running the app locally.

## Prerequisites

- **Node.js 20+** (Vite 5 and modern `@nestjs/*` packages require it — Node 16 will fail
  the frontend build with a `crypto.getRandomValues` error)
- **MySQL 8** running locally

## 1. Database

```bash
mysql -u root -p < database/schema.sql
```

(On Ubuntu, `root@localhost` typically uses socket auth, not a password — see
[`PLAN.md` §5](./PLAN.md#5-a10s-debugging-record) if `mysql -u root -p` refuses your
password; the fix is a dedicated app user with real password auth.)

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
npm run seed                  # refreshes the exercise/meal catalogs (idempotent)
npm run start:dev
```

The GraphQL playground is at **http://localhost:4000/graphql**. On first boot, TypeORM's
`synchronize: true` (dev-only) will (re)create tables/columns to match the entities if they
don't already exist from `schema.sql`.

Run the business-logic + edge-case test suite (no DB required — these are pure functions):

```bash
npm test
```

## 3. Frontend (React + Vite + Tailwind + Apollo Client + Recharts)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. It talks to the backend at `http://localhost:4000/graphql`
by default (override with `VITE_GRAPHQL_URL` in a `.env` file if needed).

## Tabs

| Tab | Route | What it does |
|---|---|---|
| Dashboard | `/` | Stat cards (BMI/BMR/TDEE/target calories/macros) + workout, diet, and progress tables |
| Progress | `/progress` | BMI-over-time and weight-over-time line charts (Recharts) |
| Exercises | `/exercises` | Browse the full exercise catalog, filterable by muscle group / equipment / difficulty |
| Meals | `/meals` | Browse the full meal catalog, filterable by meal type / veg-non-veg / max calories |
| Profile | `/profile` | Set age, gender, height, weight, activity level, goal, experience level, and diet preference; regenerates your workout + diet plans |
| Settings | `/settings` | Update name/email, change password |

## Using the app

1. **Sign up** at `/register`.
2. Fill out your **Profile** — saving it recomputes your BMI, calorie targets, and macros,
   and generates a fresh weekly workout split + 7-day diet plan (filtered to vegetarian
   meals only if you selected that diet preference).
3. View everything on the **Dashboard**, or dig into trends on **Progress**, or just browse
   the **Exercises**/**Meals** catalogs independent of your generated plan.
4. Log a new weight entry any time — it appends to `progress_logs`, inserts a new
   `bmi_history` row, and updates `user_metrics.weight`, so every number on the dashboard
   and every point on the Progress charts moves accordingly.

## Formulas used (A3/A4 — Business Logic agents, see PLAN.md)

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
functions — see `backend/src/fitness/*.spec.ts` and `edge-cases.spec.ts`, **104 tests total,
all passing**, zero database required to run them.

## Project layout

```
PLAN.md               10-subagent dependency graph, architecture, and debugging record
database/             MySQL DDL + seed data
backend/
  src/entities/        TypeORM entities (also GraphQL object types, code-first)
  src/fitness/         A3/A4 — pure calculators + generators (BMI, BMR/TDEE, macros, workout split, diet)
  src/auth/            JWT register/login + account settings (updateAccount, changePassword)
  src/metrics/         updateUserMetrics, getBmiHistory
  src/workout/         generateWorkoutPlan, getWorkoutPlan, getExercises (+ dto/exercise-filter.input.ts)
  src/diet/            generateDietPlan, getDietPlan, getMeals (+ dto/meal-filter.input.ts)
  src/progress/        logProgress, getProgress
  src/dashboard/       getUserDashboard (aggregates everything)
frontend/
  src/pages/           Login, Register, Profile, Dashboard, Progress Charts, Exercise Library, Meal Library, Settings
  src/components/      NavBar, StatCards, WorkoutTable, DietTable, ProgressTable, LogProgressForm
  src/graphql/         Apollo client + all query/mutation documents
  src/utils/format.js  GraphQL enum → display-text helper
```
