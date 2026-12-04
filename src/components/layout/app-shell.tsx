"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useSession, signOut } from "next-auth/react";
import {
  Home,
  Users,
  Briefcase,
  MessageSquare,
  Bell,
  Search,
  Sun,
  Moon,
  LogOut,
  Settings,
  User,
  Building2,
  PlusSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLiveCounts } from "@/components/layout/live-badges";

const NAV_ITEMS = [
  { href: "/", label: "Feed", icon: Home },
  { href: "/network", label: "Network", icon: Users },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/messaging", label: "Messaging", icon: MessageSquare },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

export function BlockedInLogo() {
  return (
    <div className="flex items-center gap-2 font-bold tracking-tight">
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400/30">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="square"
        >
          <rect x="3" y="3" width="8" height="8" />
          <rect x="13" y="3" width="8" height="8" />
          <rect x="3" y="13" width="8" height="8" />
          <path d="M13 17h8M17 13v8" />
        </svg>
      </div>
      <span className="text-lg text-[var(--foreground)]">
        Blocked<span className="text-emerald-500">In</span>
      </span>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const { unreadNotifications, unreadMessages } = useLiveCounts();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="shrink-0">
              <BlockedInLogo />
            </Link>
            <form
              action="/search"
              method="GET"
              className="hidden sm:flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--muted)] px-3 py-1.5 text-sm focus-within:ring-2 focus-within:ring-emerald-500"
            >
              <Search className="h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                name="q"
                type="search"
                placeholder="Search citizens, companies, jobs..."
                className="w-48 lg:w-64 bg-transparent outline-none placeholder:text-[var(--muted-foreground)]"
              />
            </form>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "text-emerald-500 bg-emerald-500/10"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="flex items-center gap-1">
                    {item.label}
                    {item.href === "/notifications" && unreadNotifications > 0 && (
                      <span className="rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold text-white">
                        {unreadNotifications}
                      </span>
                    )}
                    {item.href === "/messaging" && unreadMessages > 0 && (
                      <span className="rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold text-white">
                        {unreadMessages}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <Sun className="h-4 w-4 hidden dark:block" />
              <Moon className="h-4 w-4 block dark:hidden" />
            </button>

            {session?.user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={`/in/${session.user.profileSlug ?? "me"}`}
                  className="flex items-center gap-2 rounded-md border border-[var(--border)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--muted)]"
                >
                  <User className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="hidden sm:inline">{session.user.name}</span>
                </Link>
                <Link
                  href="/company/new"
                  title="Create Company"
                  className="hidden sm:inline-flex rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                >
                  <Building2 className="h-4 w-4" />
                </Link>
                <Link
                  href="/settings"
                  title="Settings"
                  className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                >
                  <Settings className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  title="Sign out"
                  className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-red-500/10 hover:text-red-500"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                Continue with Discord
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 pb-20 md:pb-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="hidden md:block border-t border-[var(--border)] py-4 text-center text-xs text-[var(--muted-foreground)]">
        BlockedIn — A <span className="font-semibold text-emerald-500">De Ruyter</span> Product
      </footer>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 z-40 flex md:hidden items-center justify-around border-t border-[var(--border)] bg-[var(--card)] py-2">
        {NAV_ITEMS.slice(0, 2).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-0.5 text-[10px] text-[var(--muted-foreground)]"
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <Link
          href="/?compose=1"
          className="flex flex-col items-center gap-0.5 text-[10px] text-emerald-500 font-medium"
        >
          <PlusSquare className="h-5 w-5" />
          <span>Post</span>
        </Link>
        {NAV_ITEMS.slice(2, 4).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-0.5 text-[10px] text-[var(--muted-foreground)]"
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
