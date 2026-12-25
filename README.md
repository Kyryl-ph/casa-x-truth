# Casa × Truth

**Type any address in Spain and see what the listing does not tell you:** flood zones, night noise, radon, seismic risk and real hours of sun, from official public data.

**Live:** [casaxtruth.eu](https://casaxtruth.eu/en/) · **MCP server for AI assistants:** `https://casaxtruth.eu/mcp` ([docs](https://github.com/Kyryl-ph/casaxtruth-mcp)) · Free, no sign-up

![Home page of Casa × Truth with the address search](docs/home.png)

## The problem

Spain publishes excellent data about its buildings and its land, but it is spread over a dozen government services with different formats, map projections and spellings of the same street. Someone about to sign for a flat has no practical way to check it.

Casa × Truth turns one address into one page, says where each figure comes from, and separates official data from its own calculations.

![Property report with five checks: flood, noise, radon, seismic and air](docs/report.png)

## How it works

```mermaid
flowchart LR
  U[Browser] --> W[Cloudflare Worker]
  A[Claude, ChatGPT, Cursor] -->|MCP| W
  W --> G[Address search<br/>CartoCiudad + Cadastre]
  G --> S[Official sources]
  S --> C[Cadastre: building, floors, year]
  S --> F[MITECO: flood zones]
  S --> N[SICA: noise maps]
  S --> P[PVGIS: solar yield]
  W --> R[(Reference tables<br/>radon, seismic, climate)]
  W --> D[(D1 cache)]
  Q[Queues + daily workflow] --> D
```

| Area | Where to look |
|---|---|
| Address search that survives typos, co-official languages and missing numbers | [`src/geocode-input.ts`](src/geocode-input.ts), [`src/address-catastro.ts`](src/address-catastro.ts) |
| Calls to official sources and the merged report | [`src/sources.ts`](src/sources.ts) |
| Sun position, facade orientation and shadows | [`src/solar.ts`](src/solar.ts), [`client/src/components/Sun3DViewer.tsx`](client/src/components/Sun3DViewer.tsx) |
| MCP server | [`src/mcp.ts`](src/mcp.ts) |
| Queues and the daily job | [`src/jobs.ts`](src/jobs.ts) |
| Extracting tables from the official gazette (PDF) | [`scripts/parse-boe-tables.py`](scripts/parse-boe-tables.py) |

**Stack:** TypeScript, React, Three.js, MapLibre, Cloudflare Workers, D1, KV, Queues and Workflows. Four languages: Spanish, English, German and Finnish.

## Decisions worth explaining

- **A failed source is shown as failed.** If a government service is down, the report says so. It never fills the gap with a guess or reads "no answer" as "no risk".
- **No owner names and no cadastral value.** Spanish law protects both, so they are never requested or shown.
- **Reference tables ship with the code.** Radon, seismic and climate data change rarely. Serving them from the bundle instead of the database keeps reads inside the free tier.
- **Deploys refuse to go backwards.** An old branch once overwrote a newer version in production. Now [`scripts/deploy.mjs`](scripts/deploy.mjs) checks which commit is live and stops if your branch does not contain it.
- **The search has its own test set.** 88 addresses, many of them real searches that once failed, run before each deploy. This repository includes only the control cases, because the rest were typed by users.

### A bug that taught me something

The seismic table was extracted from the official PDF, and the text tool shifted some rows. Twelve municipalities went missing, and the city of Murcia was shown as "minimum" risk when its official value is 0.15 g. It was fixed by extracting the text in raw order and checking the row count against the official annex. Since then, a table is not trusted until its totals match the source.

## Run it locally

```bash
npm install
npm run build
npx wrangler dev
```

Tests of the address search, no network needed: `node scripts/test-buscador-unit.mjs`

To deploy your own copy, put your Cloudflare IDs in `wrangler.jsonc`. Secrets (`ADMIN_KEY`, `RESEND_API_KEY`, `TURNSTILE_SECRET`) go in with `wrangler secret put`.

## About this repository

This is a clean export of the private repository that runs the site, so it has a short history. It leaves out unpublished articles, city photos and internal documents. Code comments are in Spanish.

Built by [Kyrylo Dubilyer](https://www.linkedin.com/in/kyrylo-dubilyer), working with AI coding agents (Claude Code). See [LICENSE.md](LICENSE.md) for terms of use.

Data belongs to its publishers: Dirección General del Catastro, MITECO, CartoCiudad (IGN), PVGIS (European Commission), Open-Meteo and OpenStreetMap contributors. Informational only: it does not replace a technical survey.
