import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

// Where the CLI QA-Agent writes its runs. Same machine as this dashboard.
export function runsDir() {
  return process.env.QA_RUNS_DIR || path.resolve(process.cwd(), "..", "qa-runs");
}

// Path-traversal guard: run ids must be simple filesystem-safe slugs.
const SAFE_ID = /^[a-z0-9._-]+$/i;
function safe(id) {
  return typeof id === "string" && SAFE_ID.test(id) && id !== "." && id !== "..";
}

function summaryFromRun(name, r) {
  return {
    id: r.id || name,
    feature: r.feature || name,
    app: r.app || "",
    env: r.env || "",
    finishedAt: r.finishedAt || r.startedAt || "",
    status: r.status || "completed",
    overall: r.scores?.overall ?? null,
    pass: r.coverage?.pass ?? 0,
    fail: r.coverage?.fail ?? 0,
    blocked: r.coverage?.blocked ?? 0,
    bugs: Array.isArray(r.bugs) ? r.bugs.length : 0,
    sample: !!r.sample,
  };
}

// List all runs (newest first). Prefer index.json; fall back to scanning.
export function listRuns() {
  const dir = runsDir();
  const indexPath = path.join(dir, "index.json");
  if (existsSync(indexPath)) {
    try {
      const arr = JSON.parse(readFileSync(indexPath, "utf8"));
      if (Array.isArray(arr)) return arr;
    } catch {}
  }
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const rp = path.join(dir, name, "run.json");
    if (!existsSync(rp)) continue;
    try {
      out.push(summaryFromRun(name, JSON.parse(readFileSync(rp, "utf8"))));
    } catch {}
  }
  out.sort((a, b) => String(b.finishedAt).localeCompare(String(a.finishedAt)));
  return out;
}

// Full record for one run, or null.
export function getRun(id) {
  if (!safe(id)) return null;
  const rp = path.join(runsDir(), id, "run.json");
  if (!existsSync(rp)) return null;
  try {
    return JSON.parse(readFileSync(rp, "utf8"));
  } catch {
    return null;
  }
}

// Raw human report HTML for one run, or null.
export function getReportHtml(id) {
  if (!safe(id)) return null;
  const run = getRun(id);
  const file = (run && run.reportHtml) || "report.html";
  if (!safe(file.replace(/\.html$/i, ""))) return null; // no nested paths
  const p = path.join(runsDir(), id, file);
  if (!existsSync(p)) return null;
  try {
    return readFileSync(p, "utf8");
  } catch {
    return null;
  }
}
