import { connection } from "next/server";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

/** Comma-separated list of Google accounts allowed to see live data. */
export function allowedEmails(): string[] {
  return (process.env.ALLOWED_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export const isAllowed = (email?: string | null) =>
  !!email && allowedEmails().includes(email.toLowerCase());

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  callbacks: {
    // Reject anyone not on the allow-list before a session is ever created.
    signIn({ profile }) {
      return Boolean(profile?.email_verified) && isAllowed(profile?.email);
    },
  },
});

/** Owner login is optional: without AUTH_SECRET the app runs in demo-only mode. */
export const authConfigured = () => Boolean(process.env.AUTH_SECRET);

/** Like auth(), but returns null (still request-time) when login isn't configured. */
export async function getSession() {
  if (!authConfigured()) {
    await connection();
    return null;
  }
  return auth();
}
