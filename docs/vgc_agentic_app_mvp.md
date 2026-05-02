# MVP: Agentic VGC Preparation and Replay Review Assistant

## 1. MVP goal

The MVP should prove one complete feedback loop:

```text
Set active team
-> theory an opponent team
-> review a replay or BO3 set
-> propose evidence-backed memory updates
-> use those notes in the next matchup theory report
```

This first version should optimize for correctness, grounded analysis, and development speed over UI polish.

## 2. MVP product shape

The MVP will be a local-first application with:

- one orchestrator agent
- deterministic team parsing
- deterministic replay parsing
- deterministic damage calculation
- structured matchup memory
- markdown report generation
- a thin TypeScript web frontend
- a Python backend API
- an optional CLI entrypoint for development
- Dockerized deployment via frontend and backend containers

This keeps the implementation small while preserving the same boundaries the final product will need.

The recommended operating model is:

- run locally in Python during development
- run the frontend in a standard TypeScript web workflow during development
- run in Docker for normal usage and deployment
- persist app state through mounted volumes

## 3. What the MVP must do

### 3.1 Active team management

The user can:

- set an active team from raw Showdown importable text
- optionally set an active team from a Pokepaste URL
- view the parsed active team

The system must:

- parse the team deterministically
- store the team with a stable team ID
- persist one current active team pointer

### 3.2 Matchup theory

The user can:

- submit an opponent team as raw Showdown importable text
- optionally submit a Pokepaste URL
- request a matchup theory report against the active team

The system must:

- parse the opponent team deterministically
- retrieve exact matchup memory notes for the active team and opponent team
- retrieve archetype notes only if they were explicitly tagged in memory
- run damage calcs for any claims about KOs, survival, or key benchmarks
- generate a structured markdown matchup report

### 3.3 Replay and BO3 review

The user can:

- submit one replay URL or raw battle log
- submit two to three replay URLs for a BO3 review

The system must:

- parse each replay deterministically
- identify which side matches the active team
- extract factual battle events needed for review
- compare replay outcomes to prior matchup theory when available
- generate a structured markdown review report

### 3.4 Matchup memory

The system must:

- store structured memory notes tied to teams and evidence
- retrieve notes during matchup theory and replay review
- propose memory updates after replay review
- require explicit user approval before saving proposed replay-derived notes

### 3.5 Evaluation harness

The MVP must include automated tests for:

- team parser correctness
- replay parser correctness on known examples
- damage calculation integration
- report grounding checks for replay review
- memory note validation rules

## 4. What is out of scope for the MVP

The MVP should not include:

- live play support
- real-time battle recommendations
- a polished or heavily designed frontend
- automatic archetype similarity search or embeddings
- advanced line simulation beyond deterministic calcs
- automatic memory writes without approval
- large-scale dataset ingestion
- user accounts or multi-user sync

These can be layered in later without changing the repo shape.

## 5. MVP interface

The recommended MVP interface is:

- a thin TypeScript web app for the main workflows
- markdown reports saved to disk
- SQLite-backed local storage
- Docker Compose for frontend, backend, and persistence
- CLI commands kept for development and debugging

Recommended MVP screens:

- Active Team
- Matchup Prep
- Replay Review
- Memory
- Reports

Suggested CLI commands:

```text
vgc-coach team set --file my_team.txt
vgc-coach team show
vgc-coach matchup theory --opponent opponent_team.txt
vgc-coach replay review --url <showdown_replay_url>
vgc-coach replay review-set --urls <url1> <url2> <url3>
vgc-coach memory list
vgc-coach memory approve --note <note_id>
```

Suggested Docker commands:

```text
docker compose up --build
docker compose run --rm api vgc-coach team set --file /workspace/data/my_team.txt
docker compose run --rm api vgc-coach matchup theory --opponent /workspace/data/opponent_team.txt
```

This gives us a usable product quickly while letting the real user workflow happen in the browser instead of only through the terminal.

## 6. MVP architecture

Use a single orchestrator with deterministic tool adapters.

```text
TypeScript web UI / CLI
-> Python API
-> application services
-> orchestrator
-> deterministic tools
-> storage
-> markdown reports
```

Core rules:

- parsed structured data is the source of truth
- the LLM does not parse teams or replays directly
- the damage calculator is required for benchmark claims
- replay-derived memory updates are staged before approval
- the app must run cleanly inside Docker with mounted volumes for stateful data

## 7. MVP tool scope

### Team parser

Required now:

- raw Showdown importable parsing
- stable fingerprinting
- normalized structured output

Optional in MVP if easy:

- Pokepaste fetch and parse

### Replay parser

Required now:

- replay URL fetch or raw log ingest
- player mapping
- winner
- leads
- brought Pokemon
- revealed moves
- revealed items
- tera usage
- KOs
- turn count
- turn-by-turn event structure

### Damage calculator

Required now:

- a deterministic adapter around an existing calculator library or service
- field-state inputs for weather, terrain, screens, and common doubles modifiers
- structured output used directly in reports

### Memory

Required now:

- exact team matchup retrieval
- manually tagged archetype note retrieval
- staged note proposals
- note approval and invalidation

Not required yet:

- fuzzy similarity retrieval
- auto-clustering of archetypes

## 8. Suggested MVP delivery phases

### Phase 1: Foundations

- project scaffolding
- Dockerfiles, docker-compose.yml, and .dockerignore
- frontend app scaffold
- backend API scaffold
- schemas and storage
- team parser
- active team workflow

### Phase 2: Matchup theory

- opponent team ingest
- damage calc adapter
- first matchup report
- exact memory retrieval

### Phase 3: Replay review

- replay parser
- side alignment
- single replay review report
- proposed memory updates

### Phase 4: BO3 and eval hardening

- multi-replay set review
- comparison against prior theory
- approval flow for memory notes
- eval suite expansion

## 9. Repo structure

This structure is designed so the MVP and final product share the same top-level layout.

```text
vgc-review-agent/
├── apps/
│   ├── cli/
│   │   ├── __init__.py
│   │   └── main.py
│   └── web/
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── public/
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── routes/
│           ├── components/
│           ├── features/
│           ├── lib/
│           └── styles/
├── docker/
│   ├── api-entrypoint.sh
│   ├── web-entrypoint.sh
│   └── compose/
├── docs/
│   ├── vgc_agentic_app_spec.md
│   └── vgc_agentic_app_mvp.md
├── src/
│   └── vgc_coach/
│       ├── __init__.py
│       ├── config.py
│       ├── api/
│       │   ├── __init__.py
│       │   ├── app.py
│       │   └── routes/
│       ├── orchestrator/
│       │   ├── __init__.py
│       │   └── coach_agent.py
│       ├── application/
│       │   ├── __init__.py
│       │   ├── active_team_service.py
│       │   ├── matchup_service.py
│       │   ├── replay_review_service.py
│       │   └── memory_service.py
│       ├── domain/
│       │   ├── __init__.py
│       │   ├── teams.py
│       │   ├── replays.py
│       │   ├── matchups.py
│       │   ├── memory.py
│       │   └── calcs.py
│       ├── schemas/
│       │   ├── __init__.py
│       │   ├── team_schema.py
│       │   ├── replay_schema.py
│       │   ├── matchup_schema.py
│       │   └── memory_schema.py
│       ├── tools/
│       │   ├── __init__.py
│       │   ├── team_parser/
│       │   │   ├── __init__.py
│       │   │   └── parser.py
│       │   ├── replay_parser/
│       │   │   ├── __init__.py
│       │   │   └── parser.py
│       │   ├── damage_calc/
│       │   │   ├── __init__.py
│       │   │   └── adapter.py
│       │   ├── memory_store/
│       │   │   ├── __init__.py
│       │   │   └── repository.py
│       │   └── reports/
│       │       ├── __init__.py
│       │       ├── matchup_report.py
│       │       └── replay_report.py
│       ├── storage/
│       │   ├── __init__.py
│       │   ├── db.py
│       │   ├── models.py
│       │   └── migrations/
│       └── utils/
│           ├── __init__.py
│           ├── fingerprints.py
│           └── normalization.py
├── data/
│   ├── raw/
│   ├── processed/
│   └── fixtures/
├── reports/
│   ├── matchup/
│   └── replay/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── fixtures/
│   │   ├── teams/
│   │   ├── replays/
│   │   └── calcs/
│   └── evals/
│       ├── parser_correctness/
│       ├── replay_grounding/
│       ├── memory_updates/
│       └── strategic_quality/
├── scripts/
│   ├── seed_data.py
│   └── run_evals.py
├── .dockerignore
├── .env.example
├── docker-compose.yml
├── Dockerfile.api
├── Dockerfile.web
├── pyproject.toml
└── README.md
```

## 10. Why this repo structure matches the final product

The important separation is:

- `apps/` for interfaces
- `apps/web/` for the TypeScript frontend
- `application/` for workflows and use cases
- `orchestrator/` for agent control logic
- `domain/` for core business objects
- `tools/` for deterministic adapters
- `storage/` for persistence
- container files at the repo root for predictable deployment
- `reports/` and `tests/evals/` for output quality and reliability

That means later additions can slot in cleanly:

- the MVP web app can grow without restructuring the backend package
- improved retrieval can be added under `tools/memory_store/` or a new `tools/retrieval/`
- a richer report UI can reuse `application/` and `domain/` unchanged
- more evals can expand under `tests/evals/`
- additional services can be added to `docker-compose.yml` without reorganizing the Python package

## 11. Minimal storage for MVP

Use SQLite for the MVP with tables for:

- teams
- active_team_state
- matchups
- matchup_plans
- replays
- set_reviews
- damage_calcs
- memory_notes
- proposed_memory_notes

For Dockerized use, the SQLite file should live on a mounted volume. Generated reports and any cached raw inputs should also use mounted directories so container rebuilds do not lose user state.

This is enough for a serious local-first workflow and can later move behind a repository layer without changing application logic.

## 12. Deployment requirements for MVP

The MVP should ship with:

- a frontend Docker image
- a backend Docker image
- a `docker-compose.yml` for local deployment
- environment-variable based configuration
- mounted volumes for database and report persistence
- a documented default command that starts both frontend and backend locally

The CLI should remain available inside the backend image for development and debugging tasks.

## 13. MVP acceptance criteria

The MVP is done when a user can:

1. save an active team from importable text
2. do that through a simple web UI
3. generate a matchup theory report against an opponent team
4. see calc-backed benchmark claims in that report
5. review a replay or BO3 set against the active team
6. receive proposed memory updates with evidence references
7. approve those notes and see them appear in a later matchup theory report
8. start the app with `docker compose` and persist database state and reports across container restarts

## 14. Recommended first implementation priorities

Build in this order:

1. Docker scaffold plus project storage layout
2. backend API and frontend scaffold
3. team parser plus storage
4. active team workflow
5. first web screen for active team management
6. damage calc adapter
7. matchup theory report
8. replay parser
9. replay review report
10. staged memory update flow
11. eval harness

This gives a usable product early while keeping each new layer grounded by structured data.
