import Link from "next/link";
import { getRun } from "@/lib/data";

export const dynamic = "force-dynamic";

function scoreClass(n) {
  if (n == null) return "muted";
  if (n >= 85) return "s-good";
  if (n >= 60) return "s-mid";
  return "s-bad";
}
function sevClass(sev) {
  return "sev-" + String(sev || "minor").toLowerCase();
}
function resultClass(res) {
  const r = String(res || "").toUpperCase();
  return r === "PASS" ? "pass" : r === "FAIL" ? "fail" : "blocked";
}

export default function RunPage({ params }) {
  const run = getRun(params.id);

  if (!run) {
    return (
      <>
        <Link href="/" className="back">← All runs</Link>
        <div className="card empty">
          <p><strong>Run not found.</strong></p>
          <p>No <span className="mono">run.json</span> for <span className="mono">{params.id}</span>.</p>
        </div>
      </>
    );
  }

  const cats = run.scores?.categories || {};
  const cov = run.coverage || {};
  const findings = run.findings || [];
  const bugs = run.bugs || [];
  const cases = run.cases || [];

  return (
    <>
      <Link href="/" className="back">← All runs</Link>

      <div className="topbar">
        <h1>{run.feature || run.id}</h1>
        <span className="chip">{run.status || "completed"}</span>
      </div>
      <p className="sub">
        {run.app} · {run.env} ·{" "}
        {run.url ? <a href={run.url} target="_blank" rel="noreferrer" className="mono">{run.url}</a> : "—"} ·{" "}
        build <span className="mono">{run.build || "—"}</span> · {run.finishedAt || run.startedAt || ""}
      </p>

      {run.sample && (
        <div className="banner">
          <strong>SAMPLE DATA</strong> — this run is synthetic demo data to illustrate the
          dashboard, not a real audit of {run.app}. Delete its folder under{" "}
          <span className="mono">qa-runs/</span> once you have real runs.
        </div>
      )}

      <p><a className="btn" href={`/api/report/${run.id}`} target="_blank" rel="noreferrer">Open full HTML report ↗</a></p>

      {/* SCORES */}
      <h2>Scores</h2>
      <div className="grid">
        <div className="card tile"><div className="k">Overall</div><div className={"v " + scoreClass(run.scores?.overall)}>{run.scores?.overall ?? "—"}</div></div>
        {Object.entries(cats).map(([k, v]) => (
          <div key={k} className="card tile"><div className="k">{k}</div><div className={"v " + scoreClass(v)}>{v}</div></div>
        ))}
      </div>

      {/* COVERAGE */}
      <h2>Coverage</h2>
      <div className="grid">
        <div className="card tile"><div className="k">Cases</div><div className="v">{cov.total ?? cases.length}</div></div>
        <div className="card tile"><div className="k">Pass</div><div className="v pass">{cov.pass ?? 0}</div></div>
        <div className="card tile"><div className="k">Fail</div><div className="v fail">{cov.fail ?? 0}</div></div>
        <div className="card tile"><div className="k">Blocked</div><div className="v blocked">{cov.blocked ?? 0}</div></div>
      </div>
      {(cov.inScope || cov.outScope || cov.gaps) && (
        <p className="muted" style={{ marginTop: 10 }}>
          {cov.inScope?.length ? <>In scope: {cov.inScope.join(", ")}. </> : null}
          {cov.outScope?.length ? <>Out of scope: {cov.outScope.join(", ")}. </> : null}
          {cov.gaps?.length ? <>Gaps: {cov.gaps.join("; ")}.</> : null}
        </p>
      )}

      {/* FINDINGS */}
      {findings.length > 0 && (
        <>
          <h2>Findings (ranked, with exact fixes)</h2>
          {findings.map((f) => (
            <div key={f.id} className={"finding " + String(f.severity || "").toLowerCase()}>
              <h3>{f.id} · {f.title} <span className={"chip " + sevClass(f.severity)}>{f.severity}</span></h3>
              <p className="muted">Area: {f.area || "—"} · Role: {f.role || "—"} · Repro: {f.repro || "—"}{f.case ? <> · Case: <span className="mono">{f.case}</span></> : null}</p>
              {(f.expected || f.actual) && (
                <p><strong>Expected:</strong> {f.expected}<br /><strong>Actual:</strong> {f.actual}</p>
              )}
              {f.evidence && <p className="muted">Evidence: <span className="mono">{f.evidence}</span></p>}
              {f.fix && <div className="fix"><strong>Exact fix:</strong> {f.fix}</div>}
            </div>
          ))}
        </>
      )}

      {/* WHAT WORKS */}
      {run.worksWell?.length > 0 && (
        <>
          <h2>What already works (verified live)</h2>
          <ul>{run.worksWell.map((w, i) => <li key={i}>{w}</li>)}</ul>
        </>
      )}

      {/* PRIORITY FIX ORDER */}
      {run.priorityFixOrder?.length > 0 && (
        <>
          <h2>Priority fix order</h2>
          <ol>{run.priorityFixOrder.map((p, i) => <li key={i}>{p}</li>)}</ol>
        </>
      )}

      {/* CASES */}
      {cases.length > 0 && (
        <>
          <h2>All cases ({cases.length})</h2>
          <div className="tablewrap">
            <table>
              <thead><tr><th>ID</th><th>Title</th><th>Type</th><th>Pri</th><th>Role</th><th>Result</th><th>Evidence</th></tr></thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c.id}>
                    <td className="mono">{c.id}</td>
                    <td>{c.title}</td>
                    <td>{c.type}</td>
                    <td>{c.priority}</td>
                    <td>{c.role}</td>
                    <td className={resultClass(c.result)}>{c.result}</td>
                    <td className="mono">{c.evidence || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* BUGS */}
      {bugs.length > 0 && (
        <>
          <h2>Bug appendix ({bugs.length})</h2>
          {bugs.map((b) => (
            <div key={b.id} className={"finding " + String(b.severity || "").toLowerCase()}>
              <h3>{b.id} · {b.title} <span className={"chip " + sevClass(b.severity)}>{b.severity}</span></h3>
              <p className="muted">Area: {b.area || "—"} · Role: {b.role || "—"} · Repro: {b.repro || "—"}{b.case ? <> · Case: <span className="mono">{b.case}</span></> : null}</p>
              {b.steps?.length > 0 && (<><p><strong>Steps:</strong></p><ol>{b.steps.map((s, i) => <li key={i}>{s}</li>)}</ol></>)}
              {(b.expected || b.actual) && <p><strong>Expected:</strong> {b.expected} · <strong>Actual:</strong> {b.actual}</p>}
              {b.fix && <div className="fix"><strong>Exact fix:</strong> {b.fix}</div>}
            </div>
          ))}
        </>
      )}
    </>
  );
}
