"use client";

import { useMemo, useState } from "react";
import type { Application } from "@/lib/types";

const control =
  "rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm focus:outline-2 focus:outline-accent";

export function TrackerTable({ apps }: { apps: Application[] }) {
  const [status, setStatus] = useState("all");

  const statuses = useMemo(() => [...new Set(apps.map((a) => a.status))].sort(), [apps]);
  const shown = useMemo(
    () =>
      apps
        .filter((a) => status === "all" || a.status === status)
        .sort((a, b) => (b.applied ?? "").localeCompare(a.applied ?? "")),
    [apps, status],
  );

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={control}>
          <option value="all">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="text-sm text-ink-2">{shown.length} shown</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-ink-2">
            <tr>
              <th className="py-2 pr-3 font-medium">Applied</th>
              <th className="py-2 pr-3 font-medium">Position</th>
              <th className="py-2 pr-3 font-medium">Status</th>
              <th className="py-2 pr-3 font-medium">Interview</th>
              <th className="py-2 pr-3 font-medium">Resume</th>
              <th className="py-2 font-medium">Source</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((a, i) => (
              <tr key={i} className="border-b border-line align-top">
                <td className="tnum whitespace-nowrap py-2 pr-3">{a.applied ?? "–"}</td>
                <td className="py-2 pr-3">
                  <div className="font-medium">{a.position}</div>
                  <div className="text-ink-2">{a.company}</div>
                </td>
                <td className="py-2 pr-3">{a.status}</td>
                <td className="py-2 pr-3">{a.interview ? "Yes" : ""}</td>
                <td className="py-2 pr-3">{a.resumeVersion}</td>
                <td className="py-2">{a.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="py-6 text-center text-sm text-ink-2">No applications with this status.</p>}
      </div>
    </div>
  );
}
