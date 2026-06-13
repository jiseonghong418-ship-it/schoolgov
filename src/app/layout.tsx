import type { Metadata } from "next";
import Link from "next/link";
import { Landmark } from "lucide-react";
import { AuthButtons } from "@/components/auth-buttons";
import { getSession } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "SchoolGov",
  description: "A school democracy platform modeled on the Korean legislative process."
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold no-underline">
              <Landmark className="h-5 w-5 text-primary" />
              SchoolGov
            </Link>
            <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
              <Link href="/petitions">Petitions</Link>
              <Link href="/proposals">Proposals</Link>
              <Link href="/feedback">Feedback</Link>
              <Link href="/dashboard">Dashboard</Link>
            </nav>
            <div className="flex items-center gap-3">
              {session?.user ? (
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  {session.user.name} | {session.user.role}
                </span>
              ) : null}
              <AuthButtons signedIn={Boolean(session?.user)} />
            </div>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
