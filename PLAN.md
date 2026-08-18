# PLAN.md — AI-Powered Dynamic Gym & Fitness Web App

Orchestrated as a **graph of 10 specialist subagents**. Each node produces a typed artifact
that becomes the input contract for its downstream nodes. No node is allowed to invent data
it did not receive from an upstream edge — that rule is what makes the "nothing hardcoded"
invariant (§5) actually hold, not just something claimed in a comment.

The graph started as 5 coarse phases (Schema → Business Logic → Backend/API → Frontend →
Integration/Testing). As the project grew — diet preferences, a full visual redesign, four
new tabs, and a run of real bugs found live in production — each phase split into two
sibling nodes narrow enough to map onto actual file boundaries in the repo. What's below is
the graph as it stands today, not the original sketch.

---

## 1. Dependency Graph

```
                    ┌───────────────────────┐     ┌───────────────────────────┐
                    │ A1 · Schema & Data     │────▶│ A2 · Seed Data Agent      │
                    │ Modeling Agent         │ E1  │ exercises + meals catalog │
                    │ 8 tables, FK graph,    │     │ (35 exercises, 25 meals,  │
                    │ enum vocabulary        │     │  veg/non-veg, no beef)    │
                    └───────────┬────────────┘     └─────────────┬─────────────┘
                                │ E1'                             │ E2
                                ▼                                 ▼
                    ┌───────────────────────┐     ┌───────────────────────────┐
                    │ A3 · Calculators Agent │────▶│ A4 · Generators Agent      │
                    │ bmi/energy/macros.ts   │ E3  │ workout-split.ts, diet.ts │
                    │ pure, zero framework   │     │ consumes A2's catalog     │
                    └───────────┬────────────┘     └─────────────┬─────────────┘
                                │ E3'                             │ E4
                                ▼                                 ▼
                    ┌───────────────────────┐     ┌───────────────────────────┐
                    │ A5 · Auth & Persist.  │────▶│ A6 · API/Resolvers Agent   │
                    │ entities, JWT, account │ E5  │ GraphQL resolvers/DTOs,   │
                    │ settings mutations     │     │ library queries           │
                    └───────────┬────────────┘     └─────────────┬─────────────┘
                                │ E5'                             │ E6 (schema.gql)
                                ▼                                 ▼
                    ┌───────────────────────┐     ┌───────────────────────────┐
                    │ A7 · Core Pages Agent │◀───▶│ A8 · Data & Library Agent │
                    │ auth pages, profile,  │ E7  │ tables, Progress Charts,  │
                    │ dashboard shell, nav   │     │ Exercise/Meal libraries   │
                    └───────────┬────────────┘     └─────────────┬─────────────┘
                                │                                 │
                                └───────────────┬─────────────────┘
                                                 ▼
                                   ┌───────────────────────┐
                                   │ A9 · Design System    │
                                   │ dark-gym visual layer │
                                   │ over A7 + A8's markup │
                                   └───────────┬────────────┘
                                                │ E9
                                                ▼
                                   ┌───────────────────────┐
                                   │ A10 · Integration &   │◀── E6 (contract re-check)
                                   │ Testing Agent          │
                                   │ 104 tests + live debug │
                                   └───────────────────────┘
```

### Edges (handoff contracts)

| Edge | From → To | Payload |
|------|-----------|---------|
| E1 | A1 → A2 | Enum vocabulary (`MuscleGroup`, `Difficulty`, `Equipment`, `MealType`) the catalogs must be tagged with |
| E1' | A1 → A3 | Full enum vocabulary (`Gender`, `ActivityLevel`, `Goal`, `ExperienceLevel`, `DietPreference`) the calculators branch on |
| E2 | A2 → A4 | Row shapes for `exercises` / `meals` (including `isVegetarian`) that the generators select from |
| E3 | A3 → A4 | `calcMacros` — the generators' diet builder needs a macro split before it can size meal quantities |
| E3' | A3, A4 → A5/A6 | `calcBmi`, `calcBmr`, `calcTdee`, `calcTargetCalories`, `buildWorkoutSplit`, `buildDietPlan` — all pure, synchronous, framework-free |
| E4 | A4 → A6 | Generator output shapes (`WorkoutSlot`, `DietSlot`) resolvers persist as-is |
| E5 | A5 → A6 | TypeORM entities (double as GraphQL code-first types) + `GqlAuthGuard`/`CurrentUser` that every protected resolver depends on |
| E5' | A5 → A10 | Auth/account mutation surface (`register`, `login`, `updateAccount`, `changePassword`) for auth-flow tests |
| E6 | A6 → A7, A8, A10 | Generated `schema.gql` — the single source of truth every query/mutation the UI or tests may call |
| E7 | A7 ↔ A8 | Shared layout primitives (routes, `PrivateRoute`, `useAuth`) that A8's pages mount into |
| E9 | A9 → A10 | The final rendered markup A10's manual pass actually clicks through |

**Why A3 sits off A1, not A6:** the calculators depend only on the *vocabulary* of the
schema (enums, row shapes), never on a live database connection. That inversion is what
makes 104 tests pass with plain JS objects and zero MySQL running.

---

## 2. Tech Stack & Justification

| Layer | Choice | Why |
|-------|--------|-----|
| Backend | **NestJS 10 + `@nestjs/graphql` (code-first, Apollo driver)** | Code-first means the TypeScript classes *are* the schema — one definition serves TypeORM column mapping, GraphQL type, and DTO validation. No schema drift between DB and API. |
| ORM | **TypeORM** | First-party NestJS integration (`@nestjs/typeorm`); a single class carries `@Entity`/`@Column` *and* `@ObjectType`/`@Field` decorators. |
| DB | **MySQL 8** | Required by brief; local install (8.0.46). |
| Frontend | **React 18 + Vite + Tailwind + Apollo Client** | Apollo's cache lets the dashboard refetch exactly the affected queries after a mutation, so every number on screen recomputes live. |
| Charts | **Recharts** | Declarative React charts for the Progress page's BMI/weight trend lines — no manual SVG/D3 plumbing. |
| Auth | **JWT (Passport) + bcryptjs** | Matches the required `users.password_hash` column; `bcryptjs` (pure JS) avoids the native-module build failures `bcrypt` hit in this environment. |

---

## 3. Node Charters

### A1 · Schema & Data Modeling Agent
Owns `/database` + `backend/src/entities/`. Defines 8 tables, FK graph, and the full enum
vocabulary (9 enums, including `DietPreference` added later). **Emits:** `schema.sql`,
`*.entity.ts`.

### A2 · Seed Data Agent
Owns `database/seed.sql` + `backend/src/seed.ts`. 35 exercises across every muscle group ×
equipment × difficulty; 25 meals across every meal type, each tagged `isVegetarian`, with no
beef anywhere in the catalog. Re-seeds meals idempotently (clears `diet_plans` first, since
`meal_id` is a live FK).

### A3 · Business Logic: Calculators Agent
Owns `backend/src/fitness/{bmi,energy,macros}.ts`. Zero imports from `@nestjs/*` or
`typeorm`. Every formula cited in-file (Mifflin-St Jeor, WHO BMI bands, ISSN protein ranges).

### A4 · Business Logic: Generators Agent
Owns `backend/src/fitness/{workout-split,diet}.ts`. Consumes A3's macro split and A2's
catalog shapes; never invents an exercise or meal outside the pool it's given. `diet.ts`
filters by `DietPreference` — VEG restricts to vegetarian candidates, NON_VEG is unfiltered.

### A5 · Backend: Auth & Persistence Agent
Owns `backend/src/auth/`. JWT register/login, plus account settings (`updateAccount`,
`changePassword`) added later. `JwtModule` reads its secret via `ConfigService` at runtime,
not at module-import time (see A10's debugging record — this exact bug bit the app once).

### A6 · Backend: API/Resolvers Agent
Owns `backend/src/{metrics,workout,diet,progress,dashboard}/`. Resolvers are thin: load
rows → call A3/A4 → persist → return. Includes the later-added library queries
(`getExercises`, `getMeals`) with optional filter DTOs.

### A7 · Frontend: Core Pages Agent
Owns `frontend/src/{App.jsx,pages/{Login,Register,Profile,Dashboard}Page.jsx}`,
`components/NavBar.jsx`, `context/AuthContext.jsx`. Routing, auth guarding, the profile
form, and the dashboard shell that A8's components mount into.

### A8 · Frontend: Data & Library Agent
Owns `frontend/src/components/{StatCards,WorkoutTable,DietTable,ProgressTable,LogProgressForm}.jsx`
and the four tabs added after the initial build: `ProgressChartsPage.jsx` (Recharts line
charts over `bmi_history`/`progress_logs`), `ExerciseLibraryPage.jsx`, `MealLibraryPage.jsx`,
`SettingsPage.jsx`.

### A9 · Design System Agent
A pure presentation-layer pass over A7 + A8's markup — zero logic changes. Dark near-black
background, electric-lime accent used sparingly, Bebas Neue display headings, hero-style
login/register split layout, `.card`/`.btn-primary`/`.field-input` component classes in
`index.css` so JSX class lists stay short.

### A10 · Integration & Testing Agent
104 Jest tests (36 unit + 66 edge-case + 2 diet-preference filter tests, all in
`backend/src/fitness/*.spec.ts`), zero DB required. Beyond the test suite, this node is
also the record of every real bug hit and fixed live in this app — see §5.

---

## 4. The "Nothing Hardcoded" Invariant

Every user-visible number traces back to a row in `user_metrics`:

```
user_metrics ──► calcBmi ──────────────► bmi_history.bmi_value + category
             ├─► calcBmr ─► calcTdee ─► calcTargetCalories ─► calcMacros ─► diet_plans
             │                                                 (filtered by dietPreference)
             ├─► experience_level ─────► buildWorkoutSplit ─► workout_plans
             └─► goal ─────────────────► modulates BOTH calorie target and rep ranges
```

Change `weight` by 1 kg and BMI, BMR, TDEE, target calories, all three macro grams, and every
diet-plan quantity recompute. Change `experience_level` and the split's day count changes.
Change `dietPreference` from NON_VEG to VEG and the diet plan's candidate pool shrinks to
vegetarian meals only, live, on the next generation.

---

## 5. A10's Debugging Record

The graph above describes intended data flow. In practice, six real bugs surfaced only once
the whole stack was wired together and actually exercised — each is the kind of thing no
unit test catches because it lives at a framework boundary, not inside a pure function:

1. **`ValidationPipe({ whitelist: true })` silently drops undecorated fields.** `RegisterInput.name`
   had only `@Field()` (GraphQL), no `class-validator` decorator — so `whitelist` treated it
   as an unrecognized property and stripped it before the resolver ever saw it, causing a
   MySQL `NOT NULL` violation on insert. Fix: every input field needs a validator decorator
   (`@IsNotEmpty()`, `@IsEnum()`, etc.), not just `@Field()`.
2. **NestJS GraphQL enums expose TS enum *keys*, not their values.** `registerEnumType(Gender, …)`
   makes the schema's literal `"MALE"` (the enum key), while the resolver receives `'male'`
   (the enum value) after GraphQL resolves it. The frontend was sending lowercase values and
   getting `BAD_USER_INPUT` on every enum field. Fix: frontend `<select>` options use the
   uppercase key form everywhere.
3. **`JwtModule.register()` reads `process.env` at import time; `JwtStrategy` reads it at
   runtime.** Module-level static config in `AuthModule` evaluates before `ConfigModule.forRoot()`
   (called later in `app.module.ts`) has loaded `.env` — so tokens were signed with a
   fallback secret while verification used the real one from `.env`, failing every request
   with `Unauthorized` regardless of login success. Fixed two ways: `import 'dotenv/config'`
   as the first line of `main.ts`, and switching `JwtModule.registerAsync` + `ConfigService`
   so both signing and verification resolve the secret the same way, at the same time.
4. **`repository.save(rows)` returns what you passed in, not the loaded relation.**
   `generateWorkoutPlan`/`generateDietPlan` saved rows with only `exerciseId`/`mealId` set,
   but `WorkoutPlan.exercise`/`DietPlan.meal` are non-nullable in the GraphQL schema — so the
   response tried to serialize `null` into a non-null field. Fix: re-fetch with
   `relations: [...]` after saving, mirroring the pattern already used by
   `getWorkoutPlan`/`getDietPlan`.
5. **`GraphQLISODateTime` rejects a date-only string.** `progress_logs.date` is a MySQL
   `DATE` column, which `mysql2` returns as a plain `"YYYY-MM-DD"` string — but the entity
   declared it with the `GraphQLISODateTime` scalar, which expects a full timestamp and
   silently serializes to `null` for a bare date. Fix: declare it `@Field()` (plain String)
   instead, matching what actually flows through the column.
6. **Environment/tooling mismatches outside the code itself:** Ubuntu's MySQL `root` account
   uses the `auth_socket` plugin (no password will ever work over TCP) — worked around by
   creating a dedicated `fitness_user` with real password auth; `bcrypt`'s native module
   failed to build in this sandbox (missing toolchain path) — swapped for pure-JS `bcryptjs`;
   and `mealRepo.clear()`'s `TRUNCATE` was rejected by MySQL because `diet_plans` still
   references `meals` via foreign key even once empty — swapped for a plain `DELETE`.

None of these were caught by the 104-test Jest suite, because all of them live at the
NestJS/GraphQL/MySQL/Vite framework boundary — exactly the seam A10 exists to walk, live,
after A1–A9 hand off a technically-complete but not-yet-proven system.
