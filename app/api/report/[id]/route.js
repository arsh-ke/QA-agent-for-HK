import { getReportHtml } from "@/lib/data";

export const dynamic = "force-dynamic";

// Serve the run's human-readable report.html (which lives outside /public, in qa-runs/).
export async function GET(_req, { params }) {
  const html = getReportHtml(params.id);
  if (!html) {
    return new Response("Report not found", { status: 404 });
  }
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
