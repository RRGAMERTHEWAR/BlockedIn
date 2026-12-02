import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { Bell } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const session = await auth();
  const notifications = session?.user?.id
    ? await prisma.notification.findMany({
        where: { recipientId: session.user.id },
        orderBy: { createdAt: "desc" },
        take: 40,
      })
    : [];

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Bell className="h-5 w-5 text-emerald-500" />
            Notifications
          </h1>
        </div>

        {!session?.user ? (
          <p className="text-sm text-[var(--muted-foreground)]">
            Sign in with Discord to view your notifications.
          </p>
        ) : notifications.length === 0 ? (
          <p className="text-sm text-[var(--muted-foreground)]">
            You&apos;re all caught up!
          </p>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <Link
                key={n.id}
                href={n.linkUrl ?? "/"}
                className={`block rounded-lg border border-[var(--border)] p-3 text-sm hover:bg-[var(--muted)] ${
                  !n.isRead ? "border-emerald-500/40 bg-emerald-500/5" : ""
                }`}
              >
                <p className="font-medium">{n.title}</p>
                {n.body && (
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                    {n.body}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
