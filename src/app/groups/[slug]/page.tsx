import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { Users, Lock, Globe } from "lucide-react";

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const group = await prisma.group.findUnique({
    where: { slug, deletedAt: null },
    include: {
      members: { include: { user: { include: { profile: true } } } },
      posts: {
        where: { deletedAt: null },
        include: { author: { include: { profile: true } } },
        orderBy: { createdAt: "desc" },
        take: 15,
      },
    },
  });

  if (!group) notFound();

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-2">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">{group.name}</h1>
            {group.privacy === "PRIVATE" ? (
              <Lock className="h-5 w-5 text-amber-400" />
            ) : (
              <Globe className="h-5 w-5 text-emerald-500" />
            )}
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">
            {group.description}
          </p>
          <p className="text-xs text-emerald-500 font-medium flex items-center gap-1 pt-1">
            <Users className="h-3.5 w-3.5" /> {group.members.length} members
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-bold text-sm">Group Feed</h2>
          {group.posts.length === 0 ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-xs text-[var(--muted-foreground)] pixel-border">
              No posts in this group yet.
            </div>
          ) : (
            group.posts.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border space-y-1"
              >
                <p className="font-semibold text-xs">
                  {p.author.profile?.displayName ?? p.author.username}
                </p>
                <p className="text-sm">{p.content}</p>
              </div>
            ))
          )}
        </section>
      </div>
    </AppShell>
  );
}
