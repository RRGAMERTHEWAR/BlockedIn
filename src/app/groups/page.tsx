import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { Users, Lock, Globe } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function GroupsPage() {
  const groups = await prisma.group.findMany({
    where: { deletedAt: null },
    include: { _count: { select: { members: true, posts: true } } },
    orderBy: { createdAt: "desc" },
    take: 24,
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-emerald-500" />
              DemocracyCraft Groups
            </h1>
            <p className="text-xs text-[var(--muted-foreground)]">
              Join political parties, trade guilds, and town communities.
            </p>
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)] pixel-border">
            No groups created yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((g) => (
              <Link
                key={g.id}
                href={`/groups/${g.slug}`}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border hover:border-emerald-500/50 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-base">{g.name}</h2>
                  {g.privacy === "PRIVATE" ? (
                    <Lock className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Globe className="h-4 w-4 text-emerald-500" />
                  )}
                </div>
                <p className="text-xs text-[var(--muted-foreground)] line-clamp-2">
                  {g.description}
                </p>
                <p className="text-[11px] text-emerald-500 font-medium pt-1">
                  {g._count.members} members • {g._count.posts} posts
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
