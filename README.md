# VGC Review Agent

Scaffolding for an agentic Pokemon VGC preparation and replay review assistant with:

- a Python backend package and API
- a TypeScript frontend
- Docker-based local deployment

## Current status

The repository currently contains:

- backend package scaffolding
- API scaffolding
- frontend app scaffolding
- Docker Compose setup for `api` and `web`

Core product workflows are not implemented yet.

## Repo highlights

- `docs/` contains the product spec and MVP
- `src/vgc_coach/` contains the Python backend package
- `apps/web/` contains the TypeScript frontend
- `apps/cli/` contains the CLI wrapper

## Run with Docker

```bash
docker compose up --build
```

This starts:

- backend API on `http://localhost:8000`
- frontend on `http://localhost:3000`

## Run the backend CLI in Docker

```bash
docker compose run --rm api vgc-coach info
```

## Local frontend development

```bash
cd apps/web
npm install
npm run dev
```
