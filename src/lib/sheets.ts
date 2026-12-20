import "server-only";
import { cacheLife } from "next/cache";
import { JWT } from "google-auth-library";
import { toApplications, toFeedJobs } from "./parse";
import type { Application, FeedJob } from "./types";

const SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";

export function sheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEET_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY,
  );
}

async function fetchRange(range: string): Promise<unknown[][]> {
  const client = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    // Vercel/.env store the key with literal "\n" sequences.
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    scopes: [SCOPE],
  });
  const { token } = await client.getAccessToken();
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${process.env.GOOGLE_SHEET_ID}` +
    `/values/${encodeURIComponent(range)}?valueRenderOption=FORMATTED_VALUE`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error(`Sheets API ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  const body = (await res.json()) as { values?: unknown[][] };
  return body.values ?? [];
}

/** Live Feed tab. Cached for a few minutes so page loads don't hammer the API. */
export async function getLiveFeed(): Promise<FeedJob[]> {
  "use cache";
  cacheLife("minutes");
  return toFeedJobs(await fetchRange(process.env.FEED_RANGE ?? "Feed!A1:Z"));
}

/** Live Tracker tab. */
export async function getLiveTracker(): Promise<Application[]> {
  "use cache";
  cacheLife("minutes");
  return toApplications(await fetchRange(process.env.TRACKER_RANGE ?? "Tracker!A1:Z"));
}
