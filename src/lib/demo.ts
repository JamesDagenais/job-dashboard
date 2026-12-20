import { cacheLife } from "next/cache";
import type { Application, FeedJob } from "./types";

// Fictional companies and roles for the public demo. No real data lives here.

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const pick = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

const isoDaysAgo = (today: Date, days: number) => {
  const d = new Date(today);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
};

const COMPANIES = [
  "Lumenpath", "Kettle & Co", "Brightwave Labs", "Orbitly", "Nordhaven Systems",
  "Quillstack", "Parcelion", "Fernwood Analytics", "Tidepool AI", "Hollowbrook",
  "Vantage Loop", "Marlow Robotics", "Cobalt Harbor", "Sprucely", "Gridline Health",
  "Pebblestone", "Arcwise", "Juniper Rail", "Mosaic Freight", "Saltbox Software",
];

const ARCHETYPES = {
  technical_support: ["Technical Support Specialist", "Technical Support Engineer", "Support Analyst (API)"],
  customer_success_onboarding: ["Customer Success Manager", "Onboarding Specialist", "Implementation Associate"],
  automation_ai_ops: ["AI Automation Specialist", "Workflow Automation Engineer", "RevOps Automation Analyst"],
  junior_developer: ["Junior Software Developer (Python)", "Junior Backend Developer", "Graduate Web Developer"],
  operations: ["Business Operations Associate", "Process Operations Analyst"],
} as const;

const LOCATIONS = ["Berlin", "Berlin, hybrid", "Remote (Germany ok)", "Berlin, remote (germany ok)", "Hamburg or Berlin, hybrid"];
const GERMAN = ["none", "none", "none", "nice_to_have", "nice_to_have", "required"];
const WHY = [
  "Support role with API troubleshooting and automation work; English working language and clear growth path.",
  "Strong match on n8n and workflow automation; asks for 1–2 years experience, German only a plus.",
  "B2B SaaS onboarding role close to target archetype; seniority is not stated and may be higher.",
  "Junior Python role with hybrid setup and no German required; product is data-heavy.",
  "Remote within Germany, English-first team; posting is short on salary and experience details.",
];

export async function getDemoFeed(): Promise<FeedJob[]> {
  "use cache";
  cacheLife("days");
  const r = rng(42);
  const today = new Date();
  const keys = Object.keys(ARCHETYPES) as (keyof typeof ARCHETYPES)[];
  return Array.from({ length: 24 }, (_, i) => {
    const archetype = pick(r, keys);
    const score = Math.round(64 + r() * 36);
    return {
      date: isoDaysAgo(today, Math.floor(r() * 25)),
      title: pick(r, ARCHETYPES[archetype]),
      company: pick(r, COMPANIES),
      url: `https://example.com/jobs/${1000 + i}`,
      roleType: r() > 0.25 ? "junior · full_time" : "junior · other",
      german: pick(r, GERMAN),
      entryFriendly: r() > 0.15,
      salaryK: r() > 0.6 ? Math.round(38 + r() * 20) : null,
      rank: 1 + Math.floor(r() * 3),
      score,
      archetype,
      location: pick(r, LOCATIONS),
      why: pick(r, WHY),
      similarity: Math.round((0.6 + r() * 0.15) * 1000) / 1000,
    };
  }).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
}

export async function getDemoTracker(): Promise<Application[]> {
  "use cache";
  cacheLife("days");
  const r = rng(7);
  const today = new Date();
  const titles = Object.values(ARCHETYPES).flat();
  return Array.from({ length: 64 }, () => {
    const daysAgo = Math.floor(r() * 170);
    const applied = isoDaysAgo(today, daysAgo);
    const roll = r();
    const status =
      daysAgo < 10 ? "Applied" : roll < 0.5 ? "Rejected" : roll < 0.62 ? "Interview" : roll < 0.65 ? "Offer" : "Applied";
    const interview = status === "Interview" || status === "Offer" || (status === "Rejected" && r() < 0.12);
    return {
      position: pick(r, titles),
      company: pick(r, COMPANIES),
      resumeVersion: pick(r, ["Ops", "Ops", "Support", "Automation", "Dev"]),
      coverLetter: pick(r, ["Yes", "No", "N/A"]),
      salary: r() > 0.5 ? `${Math.round(36 + r() * 14)}k` : "n/a",
      applied,
      status,
      interview,
      followUp: isoDaysAgo(today, daysAgo - 7),
      followUpSent: r() > 0.7,
      notes: "",
      source: pick(r, ["LinkedIn", "Company site", "n8n feed", "Referral"]),
    };
  }).sort((a, b) => b.applied.localeCompare(a.applied));
}
