import { Suspense } from "react";
import { ColumnChart, HBarChart, type Datum } from "@/components/charts";
import { TrackerTable } from "@/components/tracker-table";
import { Card, PageSkeleton, SourceBanner, StatTile, pct } from "@/components/ui";
import { loadTracker } from "@/lib/data";
import type { Application } from "@/lib/types";

export default function TrackerPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Application tracker</h1>
      <Suspense fallback={<PageSkeleton />}>
        <TrackerView />
      </Suspense>
    </>
  );
}

const WEEKS = 26;
const DAY = 86_400_000;

/** Monday (UTC) of the week containing the given ISO date, as epoch ms. */
function mondayOf(isoDate: string): number {
  const t = Date.parse(`${isoDate}T00:00:00Z`);
  const dow = (new Date(t).getUTCDay() + 6) % 7; // Mon = 0
  return t - dow * DAY;
}

const fmtWeek = (t: number) =>
  new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function perWeek(apps: Application[], todayIso: string): Datum[] {
  const thisMonday = mondayOf(todayIso);
  const counts = new Map<number, number>();
  for (const a of apps) {
    if (a.applied) counts.set(mondayOf(a.applied), (counts.get(mondayOf(a.applied)) ?? 0) + 1);
  }
  return Array.from({ length: WEEKS }, (_, i) => {
    const t = thisMonday - (WEEKS - 1 - i) * 7 * DAY;
    const n = counts.get(t) ?? 0;
    return { label: fmtWeek(t), value: n, detail: `Week of ${fmtWeek(t)}: ${n} application${n === 1 ? "" : "s"}` };
  });
}

function countBy(apps: Application[], key: (a: Application) => string) {
  const m = new Map<string, Application[]>();
  for (const a of apps) {
    const k = key(a);
    m.set(k, [...(m.get(k) ?? []), a]);
  }
  return [...m].sort((a, b) => b[1].length - a[1].length);
}

const isRejected = (a: Application) => /reject/i.test(a.status);
const isWaiting = (a: Application) => /^applied$/i.test(a.status) && !a.interview;

async function TrackerView() {
  const { source, rows, error } = await loadTracker();
  // Safe here: request data has been read above.
  const today = new Date().toISOString().slice(0, 10);

  const total = rows.length;
  const responded = rows.filter((a) => !isWaiting(a)).length;
  const interviews = rows.filter((a) => a.interview).length;
  const awaiting = rows.filter(isWaiting).length;

  const statusData: Datum[] = countBy(rows, (a) => a.status).map(([k, v]) => ({ label: k, value: v.length }));
  const resumeData: Datum[] = countBy(rows, (a) => a.resumeVersion).map(([k, v]) => {
    const iv = v.filter((a) => a.interview).length;
    return {
      label: k,
      value: v.length,
      detail: `${v.length} sent · ${iv} interview${iv === 1 ? "" : "s"} · ${pct(v.filter(isRejected).length, v.length)} rejected`,
    };
  });

  const followUps = rows
    .filter((a) => /^applied$/i.test(a.status) && a.followUp && a.followUp <= today && !a.followUpSent)
    .sort((a, b) => (a.followUp ?? "").localeCompare(b.followUp ?? ""));

  return (
    <>
      <SourceBanner source={source} error={error} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Applications" value={String(total)} />
        <StatTile label="Response rate" value={pct(responded, total)} hint={`${responded} heard back`} />
        <StatTile label="Interview rate" value={pct(interviews, total)} hint={`${interviews} interviews`} />
        <StatTile label="Awaiting reply" value={String(awaiting)} />
      </div>

      <Card title="Applications per week" subtitle={`Last ${WEEKS} weeks, by week starting Monday`} className="mt-4">
        <ColumnChart data={perWeek(rows, today)} ariaLabel={`Applications sent per week over the last ${WEEKS} weeks`} />
      </Card>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card title="By status">
          <HBarChart data={statusData} ariaLabel="Applications by status" />
        </Card>
        <Card title="By resume version" subtitle="Hover for interviews and rejection rate">
          <HBarChart data={resumeData} ariaLabel="Applications by resume version" />
        </Card>
      </div>

      <Card
        title="Follow-ups due"
        subtitle={followUps.length ? "Still at Applied, follow-up date reached, not yet sent" : undefined}
        className="mt-4"
      >
        {followUps.length === 0 ? (
          <p className="text-sm text-ink-2">Nothing due.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {followUps.map((a, i) => (
              <li key={i} className="flex justify-between gap-4 py-2">
                <span>
                  <span className="font-medium">{a.position}</span>
                  <span className="text-ink-2"> · {a.company}</span>
                </span>
                <span className="tnum whitespace-nowrap text-ink-2">due {a.followUp}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="All applications" subtitle="Newest first" className="mt-4">
        <TrackerTable apps={rows} />
      </Card>
    </>
  );
}
