import type { Application, FeedJob } from "./types";

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

const pad = (n: number) => String(n).padStart(2, "0");

function iso(y: number, m: number, d: number): string | null {
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

/**
 * Parses the date formats that show up in the sheet:
 * 2026-06-18, 2026-06-18T10:00..., 18 Jun 2026, Jun 18 2026, 6/18/2026, 18.06.2026.
 * Slash dates are month-first (US sheet locale) unless the first number can only be
 * a day; dotted and dashed ones are day-first.
 */
export function parseDate(raw: unknown): string | null {
  const s = String(raw ?? "").trim();
  if (!s) return null;

  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return iso(+m[1], +m[2], +m[3]);

  m = s.match(/^(\d{1,2})([./-])(\d{1,2})[./-](\d{2,4})$/);
  if (m) {
    const y = +m[4] < 100 ? 2000 + +m[4] : +m[4];
    const monthFirst = m[2] === "/" && +m[1] <= 12;
    return monthFirst ? iso(y, +m[1], +m[3]) : iso(y, +m[3], +m[1]);
  }

  m = s.match(/^(\d{1,2})\.?\s+([A-Za-z]{3,})\.?,?\s+(\d{4})$/);
  if (m) return iso(+m[3], MONTHS[m[2].slice(0, 3).toLowerCase()] ?? 0, +m[1]);

  m = s.match(/^([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (m) return iso(+m[3], MONTHS[m[1].slice(0, 3).toLowerCase()] ?? 0, +m[2]);

  return null;
}

/**
 * Follow-up dates often have no year ("18 Jun"). Those resolve to the first
 * matching date on or after the application date.
 */
export function parseFollowUp(raw: unknown, applied: string | null): string | null {
  const full = parseDate(raw);
  if (full || !applied) return full;

  const s = String(raw ?? "").trim();
  if (!/^\d{1,2}\.?\s+[A-Za-z]{3,}\.?$/.test(s)) return null;

  const year = +applied.slice(0, 4);
  const sameYear = parseDate(`${s} ${year}`);
  return sameYear && sameYear < applied ? parseDate(`${s} ${year + 1}`) : sameYear;
}

const num = (v: unknown): number | null => {
  const s = String(v ?? "").trim().replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

const yes = (v: unknown) =>
  /^(yes|y|true|x|✓|✔|1)$/i.test(String(v ?? "").trim());

/** Turns a 2D values array (first row = headers) into header-keyed records. */
export function toRecords(values: unknown[][]): Record<string, string>[] {
  const [header, ...rows] = values;
  if (!header) return [];
  const keys = header.map((h) => String(h ?? "").trim().toLowerCase());
  return rows.map((row) => {
    const rec: Record<string, string> = {};
    keys.forEach((k, i) => {
      if (k) rec[k] = String(row[i] ?? "").trim();
    });
    return rec;
  });
}

export function toFeedJobs(values: unknown[][]): FeedJob[] {
  return toRecords(values)
    .filter((r) => r["title"])
    .map((r) => ({
      date: parseDate(r["date"]),
      title: r["title"],
      company: r["company"] ?? "",
      url: r["url"] ?? "",
      roleType: r["role type"] ?? "",
      german: r["german"] || "unknown",
      entryFriendly: yes(r["entry-friendly"]),
      salaryK: num(r["salary (k€)"]),
      rank: num(r["rank"]),
      score: num(r["score"]),
      archetype: r["archetype"] || "other",
      location: r["location"] ?? "",
      why: r["why"] ?? "",
      similarity: num(r["similarity"]),
    }));
}

export function toApplications(values: unknown[][]): Application[] {
  return toRecords(values)
    .filter((r) => r["position"] || r["company"])
    .map((r) => {
      const interviewRaw = r["interview?"] ?? "";
      const applied = parseDate(r["applied"]);
      return {
        position: r["position"] ?? "",
        company: r["company"] ?? "",
        resumeVersion: r["resume version"] || "—",
        coverLetter: r["cover letter sent"] ?? "",
        salary: r["salary"] ?? "",
        applied,
        status: r["status"] || "Applied",
        // Any non-"no" entry (Yes, a date, "Round 1"...) counts as an interview.
        interview: interviewRaw !== "" && !/^(no|n|false|-|n\/a)$/i.test(interviewRaw),
        followUp: parseFollowUp(r["follow-up"], applied),
        followUpSent: yes(r["follow-up sent?"]),
        notes: r["notes"] ?? "",
        source: r["source"] ?? "",
      };
    });
}
