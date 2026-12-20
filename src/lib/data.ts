import "server-only";
import { getSession, isAllowed } from "@/auth";
import { getDemoFeed, getDemoTracker } from "./demo";
import { getLiveFeed, getLiveTracker, sheetsConfigured } from "./sheets";
import type { Application, Dataset, FeedJob } from "./types";

/**
 * Data access layer: the only place that decides demo vs live.
 * Live data is returned only to a signed-in, allow-listed account.
 */
async function load<T>(
  live: () => Promise<T[]>,
  demo: () => Promise<T[]>,
): Promise<Dataset<T>> {
  const session = await getSession();
  if (!isAllowed(session?.user?.email)) {
    return { source: "demo", rows: await demo() };
  }
  if (!sheetsConfigured()) {
    return { source: "demo", rows: await demo(), error: "Google Sheets env vars are not set." };
  }
  try {
    return { source: "live", rows: await live() };
  } catch (e) {
    console.error(e);
    return { source: "demo", rows: await demo(), error: "Could not read the Google Sheet." };
  }
}

export const loadFeed = (): Promise<Dataset<FeedJob>> => load(getLiveFeed, getDemoFeed);
export const loadTracker = (): Promise<Dataset<Application>> => load(getLiveTracker, getDemoTracker);
