import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { Users, UserPlus, BadgeCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NetworkPage() {
  const session = await auth();

  const [pendingRequests, connections, suggestions] = await Promise.all([
    session?.user?.id
      ? prisma.connection.findMany({
          where: { addresseeId: session.user.id, status: "PENDING" },
          include: { requester: { include: { profile: true } } },
        })
      : Promise.resolve([]),
    session?.user?.id
      ? prisma.connection.findMany({
          where: {
            status: "ACCEPTED",
            OR: [
              { requesterId: session.user.id },
              { addresseeId: session.user.id },
            ],
          },
          include: {
            requester: { include: { profile: true } },
            addressee: { include: { profile: true } },
          },
        })
      : Promise.resolve([]),
    prisma.profile.findMany({
      where: session?.user?.id ? { userId: { not: session.user.id } } : {},
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-emerald-500" />
              My Network
            </h1>
            <p className="text-xs text-[var(--muted-foreground)]">
              Manage your DemocracyCraft connections and discover citizens.
            </p>
          </div>
        </div>

        {pendingRequests.length > 0 && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
            <h2 className="font-bold text-sm">
              Pending Invitations ({pendingRequests.length})
            </h2>
            <div className="space-y-3">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3"
                >
                  <div>
                    <Link
                      href={`/in/${req.requester.profile?.slug ?? req.requesterId}`}
                      className="font-semibold text-sm hover:underline"
                    >
                      {req.requester.profile?.displayName ?? req.requester.username}
                    </Link>
                    {req.note && (
                      <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                        &ldquo;{req.note}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {session?.user && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
            <h2 className="font-bold text-sm">
              Connections ({connections.length})
            </h2>
            {connections.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                You haven&apos;t connected with any citizens yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {connections.map((conn) => {
                  const other =
                    conn.requesterId === session.user.id
                      ? conn.addressee
                      : conn.requester;
                  return (
                    <Link
                      key={conn.id}
                      href={`/in/${other.profile?.slug ?? other.id}`}
                      className="rounded-lg border border-[var(--border)] p-3 hover:bg-[var(--muted)]"
                    >
                      <p className="font-semibold text-sm">
                        {other.profile?.displayName ?? other.username}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {other.profile?.headline ?? "DemocracyCraft Citizen"}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-4">
          <h2 className="font-bold text-sm flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-emerald-500" />
            People You May Know
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {suggestions.map((p) => (
              <Link
                key={p.id}
                href={`/in/${p.slug}`}
                className="rounded-xl border border-[var(--border)] p-4 hover:bg-[var(--muted)] transition-colors space-y-2"
              >
                <div className="h-12 w-12 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold text-lg">
                  {p.displayName[0]}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-sm truncate">
                      {p.displayName}
                    </span>
                    {p.minecraftVerified && (
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 mt-0.5">
                    {p.headline ?? "DemocracyCraft Citizen"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
