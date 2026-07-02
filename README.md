# 🚗 Guided Car Finder

A decision aid for confused car buyers. Instead of scrolling endless listings, the buyer
answers ~5 quick questions and gets a **ranked shortlist of 5 cars, each with plain-English
reasons for why it fits** — plus a side-by-side compare view to make the final call.

Built for the CarDekho "Software Engineer — AI-Native" take-home. Time-boxed to ~3 hours.

---

## Run locally (single command)

**Prerequisites:** Node 18+ and Python 3.9+.

```bash
npm install      # installs the root runner (concurrently)
npm run dev      # boots BOTH the API and the web app together
```

- Web app → **http://localhost:5173**
- API docs (interactive) → **http://localhost:8000/docs**

`npm run dev` uses `concurrently` to start the FastAPI backend and the Vite frontend at once.
On first run it auto-creates a Python virtualenv and installs backend deps, so there's no
separate setup step. The Vite dev server proxies `/api` to the backend — no CORS config, no
hardcoded URLs.

---

## What I built and why

The brief was deliberately vague: *take a buyer from "I don't know what to buy" to "I'm confident
about my shortlist."* The highest-value thing to build isn't a catalogue or a search box — a
confused buyer doesn't know what to search for. It's a **guided recommender**:

1. **Questionnaire** — budget, body type, use case (city/highway/family), fuel, and must-haves.
   One question per step so it never feels overwhelming.
2. **Ranked shortlist** — the backend scores every car 0–100 against the answers and returns the
   top 5, each card showing the match score and the specific reasons it was picked. The reasons are
   the trust-builder: the buyer sees *why*, not just *what*.
3. **Compare** — tick 2–3 cars to see their specs side by side and decide.

The backend does the real work (persistence + a weighted scoring/ranking engine), which is what
turns this from a static page into a decision tool.

## What I deliberately cut

- **Auth / user accounts** — irrelevant to the core "help me choose" job.
- **Live pricing / real inventory** — used a curated 50-car seed dataset instead.
- **An LLM in the product** — a deterministic rules engine is more reliable, explainable, and
  free in a 2–3h window. (The scoring is structured so an LLM layer could be added later for
  natural-language queries.)
- **Pixel-perfect design and an exhaustive test suite** — the brief explicitly deprioritises both.
- **Cloud deploy** — shipped a genuine one-command local run instead.

## Tech stack and why

| Layer | Choice | Why |
|---|---|---|
| Backend | **FastAPI + SQLite** | Minimal boilerplate, automatic `/docs`, Pydantic validation; SQLite is zero-config persistence seeded from a CSV. |
| Frontend | **React + Vite + TypeScript + Tailwind** | Fast dev server, type safety across the API boundary, quick clean UI. |
| Recommender | **Deterministic weighted scoring** | Explainable and reproducible — same input, same ranking, always a reason. |
| Dev runner | **`npm run dev` via concurrently** | One command to run the whole stack, matching the brief's "runnable in 2 minutes" bar. |

## How the scoring works

Each car gets a 0–100 score from weighted factors (weights live in one config dict in
`backend/app/scoring.py`): **budget fit (25), body type (20), use case (20), mileage (15),
safety (10), fuel (10)**, plus a bonus per satisfied must-have. The key product rule:

> **A car priced above the buyer's max budget is filtered out entirely** — an unaffordable car is
> useless to a buyer no matter how good it is, so it never appears in the results.

Use-case fit is contextual (e.g. "family" rewards seats, "city" rewards mileage and compact size),
and every point that's awarded also produces a human-readable reason shown on the card.

## What I delegated to AI vs. did manually

This was built by directing **Claude Code** with step-by-step prompts, reviewing each output.

- **AI wrote most of the code**: the FastAPI scaffold, the SQLite seeding, the React components,
  Tailwind styling, and the 50-car dataset.
- **I owned the decisions**: the product scope (recommender over catalogue), what to cut, the
  scoring model and its weights, and the hard budget rule.
- **Where AI helped most**: boilerplate and wiring — scaffolding two apps and the single-command
  runner in minutes, and generating a realistic dataset.
- **Where it got in the way / where I course-corrected**: it initially used `str | None` syntax
  that breaks on this machine's Python 3.9 (caught by running the code, fixed with `Optional`),
  and a TypeScript project-reference config that errored (simplified to a single tsconfig). Both
  were caught by *testing*, not by trusting the output — I ran the scoring engine and the build
  before believing them.

## If I had another 4 hours

- An **LLM layer** for natural-language queries ("safe family car under ₹15L") that map to filters.
- **Persisted shortlists** and shareable links.
- A **"why not" explanation** for cars that just missed the cut.
- Real data via a larger dataset (Kaggle CarDekho) and a few **pytest** cases around the scoring rules.
- Deploy to a public URL.

---

## Project structure

```
backend/         FastAPI app
  app/
    main.py      app entrypoint + startup seeding
    database.py  SQLite connection + CSV seeding
    models.py    Pydantic schemas
    scoring.py   the recommendation engine
    routes/      /cars and /recommend endpoints
  data/cars.csv  50-car seed dataset
frontend/        React + Vite + TS + Tailwind
  src/
    api.ts       typed API client
    components/   Questionnaire, Results, CarCard, Compare
package.json     root runner: `npm run dev`
```
