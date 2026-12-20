import type { Metadata } from "next";
import { Suspense } from "react";
import { Nav } from "@/components/nav";
import { UserMenu } from "@/components/user-menu";
import "./globals.css";

export const metadata: Metadata = {
  title: "Job Search Dashboard",
  description: "Job feed and application tracker, powered by an n8n pipeline and Google Sheets.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <div className="flex items-center gap-6">
              <span className="font-semibold">Job Search Dashboard</span>
              <Nav />
            </div>
            <Suspense fallback={<span className="text-sm text-ink-2">…</span>}>
              <UserMenu />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
