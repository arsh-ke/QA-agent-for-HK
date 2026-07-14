import Link from "next/link";
import { listRuns } from "@/lib/data";

export const dynamic = "force-dynamic"; // always read fresh from disk

function scoreClass(n) {
  if (n == null) return "muted";
  if (n >= 85) return "s-good";
  if (n >= 60) return "s-mid";
  return "s-bad";
}

function fmtDate(iso) {
  if (!iso) return "—";
  // Keep it simple & locale-stable: show the date part + HH:MM from the ISO string.
  const m = String(iso).match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
  return m ? `${m[1]} ${m[2]}` : String(iso);
}

export default function Home() {
  const runs = listRuns();
  const scored = runs.filter((r) => typeof r.overall === "number");
  const avg = scored.length
    ? Math.round(scored.reduce((s, r) => s + r.overall, 0) / scored.length)
    : null;
  const totalFail = runs.reduce((s, r) => s + (r.fail || 0), 0);
  const totalBugs = runs.reduce((s, r) => s + (r.bugs || 0), 0);

  return (
    <>
      <div className="topbar">
        <h1>Happy Kamper — QA Dashboard</h1>
        <span className="chip">read-only</span>
      </div>
      <p className="sub">
        Runs produced by the <span className="mono">/qa-agent</span> CLI agent. This view never
        executes tests — it only reads <span className="mono">qa-runs/</span>.
      </p>

      {runs.length === 0 ? (
        <div className="card empty">
          <p><strong>No QA runs yet.</strong></p>
          <p>Run <span className="mono">/qa-agent</span> in the CLI. When a run finishes it writes to{" "}
            <span className="mono">qa-runs/&lt;run-id&gt;/run.json</span> and appears here.</p>
        </div>
      ) : (
        <>
          <div className="grid">
            <div className="card tile"><div className="k">Total runs</div><div className="v">{runs.length}</div></div>
            <div className="card tile"><div className="k">Avg overall score</div><div className={"v " + scoreClass(avg)}>{avg == null ? "—" : avg}</div></div>
            <div className="card tile"><div className="k">Failing cases</div><div className="v fail">{totalFail}</div></div>
            <div className="card tile"><div className="k">Bugs logged</div><div className="v">{totalBugs}</div></div>
          </div>

          <h2>Runs</h2>
          <div className="runs">
            {runs.map((r) => (
              <Link key={r.id} href={`/runs/${r.id}`} className="run">
                <div>
                  <h3>
                    {r.feature || r.id}{" "}
                    {r.sample && <span className="chip badge-sample">SAMPLE</span>}
                  </h3>
                  <div className="meta">
                    {r.app} · {r.env} · {fmtDate(r.finishedAt)} · <span className="mono">{r.id}</span>
                  </div>
                </div>
                <div className="right">
                  <span className="counts">
                    <span className="chip pass">{r.pass ?? 0} pass</span>
                    <span className="chip fail">{r.fail ?? 0} fail</span>
                    <span className="chip blocked">{r.blocked ?? 0} blk</span>
                  </span>
                  <span className={"big " + scoreClass(r.overall)}>{r.overall == null ? "—" : r.overall}</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
