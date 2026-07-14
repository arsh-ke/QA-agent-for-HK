# QA Dashboard

Read-only Next.js dashboard for the Happy Kamper **QA-Agent**. The agent runs in the **CLI**
(`/qa-agent` in Claude Code) and writes structured results to `qa-runs/`. This app only
**displays** those results — it never runs tests.

## Run it
```bash
cd qa-dashboard
npm install
npm run dev        # http://localhost:4100
```

By default it reads `../qa-runs` (i.e. `Happy kamper/qa-runs`). Override with an env var:
```bash
QA_RUNS_DIR=/absolute/path/to/qa-runs npm run dev
```

## How data gets here
1. You run `/qa-agent` in the CLI and approve the test plan.
2. The agent executes and writes `qa-runs/<run-id>/run.json` (+ `report.html`, `test-cases.csv`,
   `evidence/`), then runs `build-index.mjs` to refresh `qa-runs/index.json`.
3. Refresh the dashboard — the new run appears. No restart needed (pages read fresh from disk).

The `run.json` schema is defined in
`.claude/skills/qa-agent/references/data-contract.md`.

## Pages
- `/` — all runs: scores, pass/fail/blocked counts, averages.
- `/runs/<id>` — one run: category scores, coverage, ranked findings + exact fixes,
  what-works, priority fix order, full case table, bug appendix, and a link to the raw HTML report.

## Notes
- Runs flagged `"sample": true` show a **SAMPLE DATA** badge — synthetic data for demoing the
  UI, safe to delete.
- Run ids are validated (`^[a-z0-9._-]+$`) to prevent path traversal when reading from disk.
