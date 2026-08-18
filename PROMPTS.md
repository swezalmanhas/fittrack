# PROMPTS.md — The Prompts Behind This Project

This is a log of every prompt used to build FitTrack, cleaned up into proper English, in the
order they were given. It exists for one reason: **the reason this project has a graph of
10 subagents (see [`PLAN.md`](./PLAN.md)) instead of one big undifferentiated build is that
the very first prompt explicitly asked for it.** If that prompt had just said "build me a
gym app," the result would have been a single flat pass — no node graph, no handoff
contracts, no per-agent charters. The graph exists *because it was requested as a graph*.
That's the pattern worth extracting from this log.

---

## 1. The master prompt — the one that created the graph

This is the prompt that started everything. Two things make it produce a graph instead of a
normal build: it assigns a **role** ("Act as an Orchestrator Agent"), and it explicitly bans
the alternative ("do NOT build everything in one pass"), then defines the graph's nodes and
edges by name.

> **Role & workflow instructions**
> Act as an Orchestrator Agent. Break this project down using a graph-based subagent
> workflow — do NOT build everything in one pass. Instead:
>
> 1. First create a `PLAN.md` describing the full architecture as a dependency graph of
>    subagents (nodes) and their handoffs (edges).
> 2. Spawn/simulate the following specialist subagents, each responsible for one node in
>    the graph, and have them hand off outputs to the next node:
>    - **Agent 1 — Schema Agent**: defines all data entities and relationships; outputs a
>      database schema (tables, fields, relationships).
>    - **Agent 2 — Business Logic Agent**: implements the dynamic calculation formulas
>      (BMI, BMR/TDEE, calories, workout split logic, diet logic).
>    - **Agent 3 — Backend/API Agent** (depends on Agents 1 and 2): builds REST/GraphQL
>      endpoints and business logic.
>    - **Agent 4 — Frontend/UI Agent** (depends on Agent 3's API contracts): builds the
>      user-facing site, forms, and dashboards.
>    - **Agent 5 — Integration & Testing Agent** (depends on Agents 3 and 4): wires
>      frontend to backend, tests dynamic outputs end-to-end, validates edge cases.
> 3. After each agent's part is complete, output a short **handoff summary** before moving
>    to the next node, so the workflow stays traceable.
>
> **Project**: an AI-powered dynamic gym & fitness web app. Every core feature — BMI
> calculator, calorie calculator (BMR/TDEE), workout split generator, diet plan generator,
> and a dashboard of tables (workout schedule, diet plan, progress tracking) — must be
> **dynamic**: recalculated live from user profile inputs (age, gender, height, weight,
> activity level, goal, experience level), never hardcoded per user.
>
> **Tech stack**: React (Vite) + Tailwind frontend; a backend framework of your choice,
> justified; a relational database with migrations and seed data.
>
> **Deliverables**: `PLAN.md` (the subagent graph), `/backend`, `/frontend`, `/database`
> (schema + seed data), and a `README.md` with setup instructions — plus real, cited,
> standard fitness formulas, and calculation logic kept modular and unit-testable
> separately from the UI/API layers.

**Why this produced a graph:** three specific phrases did the work —
`"graph-based subagent workflow"`, `"do NOT build everything in one pass"`, and a numbered
list of named agents with explicit `depends on` clauses. That last part — dependencies
stated per-agent — is what became the edges table in `PLAN.md` §1. A prompt that lists
*tasks* produces a checklist; a prompt that lists *agents with dependencies* produces a
graph.

A second revision of this same prompt swapped the stack specifics (NestJS + GraphQL +
MySQL + TypeORM instead of a generic Express/Postgres choice) and re-ordered Agent 2
(Business Logic) ahead of Agent 3 (Backend/API) so the calculators would be built and
handed off *before* the resolvers that consume them — directly shaping the `A3 → A4`
edge that still exists in the graph today.

---

## 2. Follow-up prompts, in order

Each of these extended or corrected the running system. None of them re-invoked the
orchestrator framing — they didn't need to, because by this point the graph, the node
ownership boundaries, and the "nothing hardcoded" invariant were already established as
standing structure. New work slotted into the existing nodes instead of starting a new
build.

1. **"How do I run the backend and frontend?"** — first real-world contact with the system;
   surfaced that the Node version installed (16) doesn't satisfy Vite 5 / modern NestJS
   packages' requirements.
2. **"Fix the MySQL access-denied error when running the schema."** — Ubuntu's `root@localhost`
   uses socket authentication, not a password; resolved by creating a dedicated
   `fitness_user` with real password auth instead.
3. **"Update the backend's `.env` yourself."** — delegated the credential wiring directly
   rather than walking through it manually.
4. **"Every API call is returning Unauthorized — is the database broken?"** — it wasn't the
   database; it was `JwtModule.register()` reading `.env` before `.env` had loaded (see
   `PLAN.md` §5, bug #3).
5. **"The generated workout plan is empty."** — the `exercises`/`meals` tables were empty;
   the seed script had never actually been run against this database.
6. **"When I select Active as my activity level, the workout schedule shows 5 days —
   that seems wrong."** — clarified that day-count is driven by *experience level*, not
   activity level; verified against the live database that the split was in fact correct
   once the account's actual saved metrics were checked.
7. **"The meal catalog includes beef — replace it, and add a vegetarian / non-vegetarian
   preference option."** — added a `DietPreference` enum end-to-end (schema → business
   logic filter → resolver → profile form), removed every beef dish, tagged all 25 meals
   `isVegetarian`, and added a green/red indicator dot to the diet table.
8. **"Give me the exact command to refresh the database, the way `npm run seed` does."** —
   walked through the restart + reseed sequence, which surfaced two more real bugs: the
   seed script also needed its own `dotenv/config` import (it runs standalone via
   `ts-node`, outside `main.ts`'s bootstrap), and `TypeORM`'s `.clear()` issues a
   `TRUNCATE` that MySQL refuses against a table still referenced by a live foreign key —
   fixed with a plain `DELETE`.
9. **"Push this project to my GitHub account."** — initialized git, wrote a `.gitignore`
   that excludes `node_modules`/`.env`/generated artifacts, and created+pushed the `fittrack`
   repo via the already-authenticated `gh` CLI.
10. **"Make the design look like an actual gym website — dark, bold, energetic — not this
    generic default styling."** — a pure presentation-layer pass: dark palette, electric-lime
    accent, Bebas Neue display font, hero-style login/register split layout, restyled tables
    and stat cards. Zero logic changes.
11. **"Add more relevant tabs."** — clarified into four concrete additions (Progress Charts,
    Exercise Library, Meal Library, Account Settings), each requiring new GraphQL
    queries/mutations on the backend before the corresponding frontend page.
12. **"Commit the changes."** (asked twice, at two different milestones) — staged and pushed
    each batch of work as its own commit with a descriptive message.
13. **"Rewrite `PLAN.md` and `README.md` to describe the orchestration in more depth, as if
    10 subagents were used, in more detail."** — the request that produced the current
    10-node graph (§1 of `PLAN.md`) by splitting each of the original 5 phases into two
    sibling nodes that map onto real file boundaries, plus a new section documenting every
    live bug found while integrating the stack.
14. **This file.** — a log of the prompts themselves, annotated with *why* the very first
    one produced graph-shaped output instead of a flat build.

---

## 3. The pattern, stated plainly

If you want an assistant to produce and follow a multi-agent graph (rather than just quietly
building the thing in whatever order seems convenient), the prompt has to supply the graph
explicitly:

- **Assign a role** that implies orchestration ("Act as an Orchestrator Agent"), not just a
  task.
- **Forbid the default** ("do NOT build everything in one pass") — otherwise the path of
  least resistance wins.
- **Name the nodes** (Schema Agent, Business Logic Agent, …) rather than describing tasks in
  prose.
- **State the edges** — say which agent *depends on* which other agent's output. Dependency
  language is what turns a list into a graph.
- **Ask for the graph as a deliverable** ("create `PLAN.md` describing the architecture as a
  dependency graph") so the structure gets written down and stays load-bearing for every
  prompt that follows, instead of evaporating after the first response.

Everything after the master prompt in this log — bug fixes, new features, a redesign, new
tabs — landed inside that existing graph's node boundaries without needing to re-state any
of this. That's the payoff: the orchestration framing is a one-time cost paid by the first
prompt, not a tax on every prompt after it.
