export type FeedJob = {
  date: string | null; // ISO yyyy-mm-dd
  title: string;
  company: string;
  url: string;
  roleType: string;
  german: string; // none | nice_to_have | required ...
  entryFriendly: boolean;
  salaryK: number | null;
  rank: number | null;
  score: number | null;
  archetype: string;
  location: string;
  why: string;
  similarity: number | null;
};

export type Application = {
  position: string;
  company: string;
  resumeVersion: string;
  coverLetter: string;
  salary: string;
  applied: string | null; // ISO yyyy-mm-dd
  status: string;
  interview: boolean;
  followUp: string | null; // ISO yyyy-mm-dd
  followUpSent: boolean;
  notes: string;
  source: string;
};

export type DataSource = "demo" | "live";

export type Dataset<T> = {
  source: DataSource;
  rows: T[];
  error?: string;
};
