# PLAN.md — AI-Powered Dynamic Gym & Fitness Web App

Orchestrated as a **graph of specialist subagents**. Each node produces a typed artifact
that becomes the input contract for its downstream nodes. No node is allowed to invent
data it did not receive from an upstream edge.

---

## 1. Dependency Graph

```
                        ┌──────────────────────────────┐
                        │  A1 · Schema Agent           │
                        │  MySQL DDL + TypeORM entities│
                        └───────────┬──────────────────┘
                                    │ E1: entity shapes, enums, FKs
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
      ┌───────────────────────────┐   ┌───────────────────────────────┐
      │ A2 · Business Logic Agent │   │  (seed data: exercises,meals) │
      │ pure fns, zero framework  │   │  consumed by A2 selectors     │
      └───────────┬───────────────┘   └───────────────┬───────────────┘
                  │ E2: calculator + generator API     │
                  └───────────────┬────────────────────┘
                                  ▼
                    ┌──────────────────────────────┐
                    │  A3 · Backend/API Agent      │
                    │  NestJS + GraphQL resolvers  │
                    └───────────┬──────────────────┘
                                │ E3: GraphQL SDL (schema.gql)
                                ▼
                    ┌──────────────────────────────┐
                    │  A4 · Frontend/UI Agent      │
                    │  React + Apollo + Tailwind   │
                    └───────────┬──────────────────┘
                                │ E4: running SPA
                                ▼
                    ┌──────────────────────────────┐
                    │  A5 · Integration & Testing  │◄──── E3 (contract re-check)
                    │  unit + e2e + edge cases     │
                    └──────────────────────────────┘
```

### Edges (handoff contracts)

| Edge | From → To | Payload |
|------|-----------|---------|
| E1 | A1 → A2 | Enum vocabularies (`Gender`, `ActivityLevel`, `Goal`, `ExperienceLevel`, `MuscleGroup`, `Difficulty`, `Equipment`, `MealType`) and row shapes for `exercises` / `meals` that the generators must filter over |
| E1' | A1 → A3 | TypeORM entities + migration; the persistence layer resolvers write through |
| E2 | A2 → A3 | `calcBmi`, `calcBmr`, `calcTdee`, `calcTargetCalories`, `calcMacros`, `buildWorkoutSplit`, `buildDietPlan` — all pure, all synchronous, all framework-free |
| E3 | A3 → A4 | Generated `schema.gql` — the single source of truth for every query/mutation the UI may call |
| E3' | A3 → A5 | Resolver surface for e2e assertions |
| E4 | A4 → A5 | Component tree + Apollo cache wiring to drive end-to-end checks |

**Why this shape:** A2 is deliberately a *leaf* off A1 rather than a child of A3. The
calculators depend only on the *vocabulary* of the schema (enums, row shapes), not on the
database connection. That inversion is what makes them unit-testable with plain objects and
no MySQL running — the core rule of this project.

---

## 2. Tech Stack & Justification

| Layer | Choice | Why |
|-------|--------|-----|
| Backend | **NestJS 10 + `@nestjs/graphql` (code-first, Apollo driver)** | Code-first means the TypeScript classes *are* the schema — one definition serves TypeORM column mapping, GraphQL type, and DTO validation. No schema drift between DB and API. |
| ORM | **TypeORM** | First-party NestJS integration (`@nestjs/typeorm`), and a single class can carry `@Entity`/`@Column` *and* `@ObjectType`/`@Field` decorators. With Prisma we'd hand-write a parallel set of GraphQL models. |
| DB | **MySQL 8** | Required by brief; already installed locally (8.0.46). |
| Frontend | **React 18 + Vite + Tailwind + Apollo Client** | Apollo's normalized cache lets the dashboard refetch exactly the affected queries after `updateUserMetrics`, so every number on screen recomputes live. |
| Auth | **JWT (Passport) + bcrypt** | Matches the required `users.password_hash` column; `@CurrentUser()` scopes every resolver to the caller. |

---

## 3. Node Charters

### A1 · Schema Agent
Owns `/database`. Defines 8 tables + FK graph + enum domains + seed data
(exercises across every muscle group × equipment × difficulty; meals across every meal type
and calorie band, so A2's selectors always have candidates to filter).
**Emits:** `database/schema.sql`, `database/seed.sql`, `backend/src/entities/*.entity.ts`.

### A2 · Business Logic Agent
Owns `backend/src/fitness/`. **Zero** imports from `@nestjs/*` or `typeorm`. Every function
takes plain data and returns plain data. Cites the source of each formula in-file.
**Emits:** `bmi.ts`, `energy.ts`, `macros.ts`, `workout-split.ts`, `diet.ts` + spec files.

### A3 · Backend/API Agent
Owns `backend/src/{auth,metrics,workout,diet,progress,dashboard}`. Resolvers are thin: load
rows → call A2 → persist → return. **No arithmetic lives in a resolver.**
**Emits:** GraphQL SDL with the required queries/mutations.

### A4 · Frontend/UI Agent
Owns `/frontend`. Profile form → `updateUserMetrics`; dashboard reads `getUserDashboard`,
`getWorkoutPlan`, `getDietPlan`, `getBmiHistory` and renders four tables. Nothing is
computed client-side except formatting.

### A5 · Integration & Testing Agent
Jest unit suite over A2 (extreme age/height/weight, every enum combination), plus an
end-to-end script that registers a user, sets metrics, generates both plans, and asserts the
numbers change when the profile changes.

---

## 4. The "Nothing Hardcoded" Invariant

Every user-visible number traces back to a row in `user_metrics`:

```
user_metrics ──► calcBmi ──────────────► bmi_history.bmi_value + category
             ├─► calcBmr ─► calcTdee ─► calcTargetCalories ─► calcMacros ─► diet_plans
             ├─► experience_level ─────► buildWorkoutSplit ─► workout_plans
             └─► goal ─────────────────► modulates BOTH calorie target and rep ranges
```

Change `weight` by 1 kg and BMI, BMR, TDEE, target calories, all three macro grams, and every
diet-plan quantity recompute. Change `experience_level` and the split's day count changes.
