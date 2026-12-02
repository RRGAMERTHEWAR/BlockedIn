import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { BadgeCheck, Building2, MapPin, Briefcase, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  const [posts, companies, citizensCount] = await Promise.all([
    prisma.post.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        author: {
          include: {
            profile: true,
            discordRoleBadges: true,
          },
        },
        company: true,
        _count: {
          select: { reactions: true, comments: true, reposts: true },
        },
      },
    }),
    prisma.company.findMany({
      where: { deletedAt: null },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where: { deletedAt: null } }),
  ]);

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Profile / Community Card */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden pixel-border">
            <div className="h-16 bg-gradient-to-r from-emerald-800 via-emerald-600 to-teal-700" />
            <div className="p-4 -mt-8">
              <div className="h-14 w-14 rounded-xl border-2 border-[var(--card)] bg-[var(--muted)] flex items-center justify-center text-lg font-bold text-emerald-500">
                {session?.user?.name?.[0] ?? "C"}
              </div>
              <h2 className="mt-2 font-bold text-base">
                {session?.user ? session.user.name : "Welcome, Citizen"}
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                {session?.user
                  ? "DemocracyCraft Professional"
                  : "Sign in with Discord to showcase your in-game career & businesses."}
              </p>
              <div className="mt-4 pt-3 border-t border-[var(--border)] flex justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">Active Citizens</span>
                <span className="font-semibold text-emerald-500">{citizensCount}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Column: Feed */}
        <section className="lg:col-span-6 space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[var(--muted-foreground)]">
                Share an update from Redmont, Oakridge, or your business...
              </p>
              <Link
                href={session?.user ? "/?compose=1" : "/login"}
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                New Post
              </Link>
            </div>
          </div>

          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
                    {post.author.profile?.displayName?.[0] ?? post.author.username[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/in/${post.author.profile?.slug ?? post.author.id}`}
                        className="font-semibold text-sm hover:underline"
                      >
                        {post.author.profile?.displayName ?? post.author.username}
                      </Link>
                      {post.author.profile?.minecraftVerified && (
                        <BadgeCheck className="h-4 w-4 text-emerald-500" />
                      )}
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {post.author.profile?.headline ?? "DemocracyCraft Citizen"}
                    </p>
                    {post.company && (
                      <p className="text-[11px] text-emerald-500 flex items-center gap-1 mt-0.5">
                        <Building2 className="h-3 w-3" />
                        {post.company.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-sm leading-relaxed whitespace-pre-line">{post.content}</p>

              <div className="pt-2 border-t border-[var(--border)] flex items-center gap-4 text-xs text-[var(--muted-foreground)]">
                <span>{post._count.reactions} Reactions</span>
                <span>{post._count.comments} Comments</span>
                <span>{post._count.reposts} Reposts</span>
              </div>
            </article>
          ))}
        </section>

        {/* Right Column: DemocracyCraft News & Featured Companies */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border space-y-3">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <span>Featured Companies</span>
            </div>
            <div className="space-y-3">
              {companies.map((company) => (
                <Link
                  key={company.id}
                  href={`/company/${company.slug}`}
                  className="block rounded-lg border border-[var(--border)] p-3 hover:bg-[var(--muted)] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs">{company.name}</span>
                    {company.isVerified && (
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                    {company.industry}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border space-y-2 text-xs text-[var(--muted-foreground)]">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--foreground)]">
              <Briefcase className="h-3.5 w-3.5 text-emerald-500" />
              <span>DemocracyCraft Economy</span>
            </div>
            <p className="flex items-center gap-1">
              <MapPin className="h-3 w-3" /> Redmont &amp; Oakridge Hiring
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
