import type { Metadata } from "next";
import { readCounters, countersEnabled } from "../lib/server/counter";
import { STATE_BY_CODE } from "../lib/usStates";
import { LANGUAGE_BY_CODE } from "../lib/languages";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Usage · Declaro", robots: { index: false, follow: false } };

function Table({ title, data, label }: { title: string; data: Record<string, number>; label?: (k: string) => string }) {
  const rows = Object.entries(data).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return null;
  return (
    <section className="mt-10">
      <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">{title}</h2>
      <table className="mt-2 w-full border-t border-line text-[15px]">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-line">
              <td className="py-2 text-ink">{label ? label(k) : k}</td>
              <td className="py-2 text-end tabular-nums text-ink-2">{v.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/**
 * Anonymous usage totals. Not linked from the site. If STATS_KEY is set in the
 * environment, the page requires ?key=<STATS_KEY>.
 */
export default async function StatsPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  if (process.env.STATS_KEY && key !== process.env.STATS_KEY) {
    return <main className="mx-auto max-w-xl px-6 py-20 text-ink-2">Not available.</main>;
  }
  const c = countersEnabled ? await readCounters() : null;

  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-20 pt-10 sm:px-6">
      <h1 className="font-serif text-[36px] text-ink">Declaro usage</h1>
      <p className="mt-2 text-[15px] text-muted">Anonymous tallies only. Visitor counts are in Vercel → Analytics.</p>
      {!c ? (
        <p className="mt-8 rounded-xl border border-line bg-surface p-4 text-[15px] text-ink-2">
          Counting isn&apos;t connected yet. Add an Upstash Redis database to the project in Vercel (Storage → Marketplace → Upstash → Redis), then redeploy.
        </p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {([
              ["Questions", c.totals.questions],
              ["Conversations", c.totals.conversations],
              ["Documents", c.totals.documents],
            ] as const).map(([label, n]) => (
              <div key={label} className="rounded-xl border border-line bg-surface p-4">
                <div className="font-serif text-[32px] tabular-nums text-ink">{n.toLocaleString()}</div>
                <div className="text-[13px] text-muted">{label}</div>
              </div>
            ))}
          </div>
          <Table title="Questions per day" data={Object.fromEntries(Object.entries(c.dailyQuestions).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 60))} />
          <Table title="By state" data={c.byState} label={(k) => STATE_BY_CODE[k]?.name ?? "Not given"} />
          <Table title="By language" data={c.byLanguage} label={(k) => LANGUAGE_BY_CODE[k]?.name ?? k} />
          <Table title="By topic" data={c.byTopic} label={(k) => k.replace("_", " ")} />
          <Table title="Voice or typed" data={c.byInput} />
          <Table title="Documents" data={c.byDocument} label={(k) => k.replace("_", " ")} />
        </>
      )}
    </main>
  );
}
