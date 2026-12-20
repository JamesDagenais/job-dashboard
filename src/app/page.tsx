import { Suspense } from "react";
import { HBarChart, type Datum } from "@/components/charts";
import { FeedTable } from "@/components/feed-table";
import { Card, PageSkeleton, SourceBanner, StatTile, humanize, pct } from "@/components/ui";
import { loadFeed } from "@/lib/data";

export default function FeedPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Job feed</h1>
      <Suspense fallback={<PageSkeleton />}>
        <FeedView />
      </Suspense>
    </>
  );
}

async function FeedView() {
  const { source, rows, error } = await loadFeed();

  const scores = rows.map((j) => j.score).filter((s): s is number => s !== null);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const noGerman = rows.filter((j) => j.german === "none").length;
  const entry = rows.filter((j) => j.entryFriendly).length;

  const byArchetype = new Map<string, number>();
  for (const j of rows) byArchetype.set(j.archetype, (byArchetype.get(j.archetype) ?? 0) + 1);
  const archetypeData: Datum[] = [...byArchetype]
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => ({ label: humanize(k), value: v }));

  return (
    <>
      <SourceBanner source={source} error={error} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Jobs in feed" value={String(rows.length)} />
        <StatTile label="Average score" value={avgScore === null ? "–" : String(avgScore)} />
        <StatTile label="No German needed" value={pct(noGerman, rows.length)} hint={`${noGerman} jobs`} />
        <StatTile label="Entry-friendly" value={pct(entry, rows.length)} hint={`${entry} jobs`} />
      </div>
      <Card title="Jobs by archetype" className="mt-4">
        <HBarChart data={archetypeData} ariaLabel="Number of jobs in the feed by archetype" />
      </Card>
      <Card title="All jobs" subtitle="Sorted by score. Click a row for the reasoning." className="mt-4">
        <FeedTable jobs={rows} />
      </Card>
    </>
  );
}
