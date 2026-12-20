"use client";

import { Fragment, useMemo, useState } from "react";
import type { FeedJob } from "@/lib/types";
import { humanize } from "./ui";

const control =
  "rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm focus:outline-2 focus:outline-accent";

export function FeedTable({ jobs }: { jobs: FeedJob[] }) {
  const [archetype, setArchetype] = useState("all");
  const [german, setGerman] = useState("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const archetypes = useMemo(() => [...new Set(jobs.map((j) => j.archetype))].sort(), [jobs]);
  const germanLevels = useMemo(() => [...new Set(jobs.map((j) => j.german))].sort(), [jobs]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .map((job, i) => ({ job, i }))
      .filter(({ job }) =>
        (archetype === "all" || job.archetype === archetype) &&
        (german === "all" || job.german === german) &&
        (!q || `${job.title} ${job.company} ${job.location}`.toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.job.score ?? -1) - (a.job.score ?? -1));
  }, [jobs, archetype, german, query]);

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <input
          type="search"
          placeholder="Search title, company, location"
          aria-label="Search jobs"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${control} min-w-56 flex-1`}
        />
        <select aria-label="Archetype" value={archetype} onChange={(e) => setArchetype(e.target.value)} className={control}>
          <option value="all">All archetypes</option>
          {archetypes.map((a) => <option key={a} value={a}>{humanize(a)}</option>)}
        </select>
        <select aria-label="German" value={german} onChange={(e) => setGerman(e.target.value)} className={control}>
          <option value="all">Any German level</option>
          {germanLevels.map((g) => <option key={g} value={g}>German: {humanize(g)}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-ink-2">
            <tr>
              <th className="py-2 pr-3 font-medium">Score</th>
              <th className="py-2 pr-3 font-medium">Role</th>
              <th className="py-2 pr-3 font-medium">Archetype</th>
              <th className="py-2 pr-3 font-medium">German</th>
              <th className="py-2 pr-3 font-medium">Location</th>
              <th className="py-2 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {shown.map(({ job, i }) => {
              const expanded = open === i;
              return (
                <Fragment key={i}>
                  <tr
                    onClick={() => setOpen(expanded ? null : i)}
                    className="cursor-pointer border-b border-line align-top hover:bg-accent-wash"
                  >
                    <td className="tnum py-2 pr-3 font-medium">{job.score ?? "–"}</td>
                    <td className="py-2 pr-3">
                      {job.url ? (
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="font-medium text-accent hover:underline"
                        >
                          {job.title}
                        </a>
                      ) : (
                        <span className="font-medium">{job.title}</span>
                      )}
                      <div className="text-ink-2">
                        {job.company}
                        {job.entryFriendly && <span className="ml-2 text-xs text-good">entry-friendly</span>}
                      </div>
                    </td>
                    <td className="py-2 pr-3">{humanize(job.archetype)}</td>
                    <td className="py-2 pr-3">{humanize(job.german)}</td>
                    <td className="py-2 pr-3">{job.location}</td>
                    <td className="tnum whitespace-nowrap py-2">
                      {job.date ?? "–"}
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={expanded ? "Hide reasoning" : "Show reasoning"}
                        className="ml-2 text-ink-2"
                      >
                        {expanded ? "▴" : "▾"}
                      </button>
                    </td>
                  </tr>
                  {expanded && (
                    <tr className="border-b border-line bg-page">
                      <td />
                      <td colSpan={5} className="py-2 pr-3 text-ink-2">
                        <span className="font-medium text-ink">Why: </span>
                        {job.why || "No reasoning recorded."}
                        {job.roleType && <span className="ml-2">· {job.roleType}</span>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className="py-6 text-center text-sm text-ink-2">No jobs match these filters.</p>}
      </div>
    </div>
  );
}
