import type { ReactNode } from "react";
import type { DataSource } from "@/lib/types";

export function Card({ title, subtitle, children, className = "" }: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-line bg-surface p-4 ${className}`}>
      {title && <h2 className="text-sm font-medium">{title}</h2>}
      {subtitle && <p className="mt-0.5 text-xs text-ink-2">{subtitle}</p>}
      <div className={title ? "mt-3" : ""}>{children}</div>
    </section>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="text-sm text-ink-2">{label}</div>
      <div className="mt-1 text-3xl font-semibold">{value}</div>
      {hint && <div className="mt-1 text-xs text-ink-2">{hint}</div>}
    </div>
  );
}

export function SourceBanner({ source, error }: { source: DataSource; error?: string }) {
  if (error) {
    return (
      <p className="mb-4 rounded-lg border border-line bg-surface px-3 py-2 text-sm">
        <span aria-hidden className="mr-1.5 text-critical">●</span>
        <strong className="font-medium">Live data unavailable:</strong> {error} Showing demo data.
      </p>
    );
  }
  return source === "live" ? (
    <p className="mb-4 text-sm text-ink-2">
      <span aria-hidden className="mr-1.5 text-good">●</span>
      Live data from Google Sheets
    </p>
  ) : (
    <p className="mb-4 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink-2">
      <strong className="font-medium text-ink">Demo mode.</strong> Companies and roles are fictional.
      The real dashboard reads a Google Sheet filled by an n8n job-scraping pipeline and is only
      visible to the owner.
    </p>
  );
}

export function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-6 w-64 rounded bg-grid" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 rounded-xl bg-grid" />)}
      </div>
      <div className="h-72 rounded-xl bg-grid" />
    </div>
  );
}

export const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "–");

export const humanize = (s: string) =>
  s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
