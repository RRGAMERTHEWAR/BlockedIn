import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { Search, Users, Building2, Briefcase, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  const [people, companies, jobs, posts] = query
    ? await Promise.all([
        prisma.profile.findMany({
          where: {
            isPublic: true,
            OR: [
              { displayName: { contains: query, mode: "insensitive" } },
              { headline: { contains: query, mode: "insensitive" } },
              { location: { contains: query, mode: "insensitive" } },
            ],
          },
          take: 10,
        }),
        prisma.company.findMany({
          where: {
            deletedAt: null,
            name: { contains: query, mode: "insensitive" },
          },
          take: 10,
        }),
        prisma.job.findMany({
          where: {
            deletedAt: null,
            isActive: true,
            title: { contains: query, mode: "insensitive" },
          },
          include: { company: true },
          take: 10,
        }),
        prisma.post.findMany({
          where: {
            deletedAt: null,
            content: { contains: query, mode: "insensitive" },
          },
          include: { author: { include: { profile: true } } },
          take: 10,
        }),
      ])
    : [[], [], [], []];

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-emerald-500" />
          <h1 className="text-xl font-bold">
            {query ? `Search results for "${query}"` : "Global Search"}
          </h1>
        </div>

        {!query ? (
          <p className="text-sm text-[var(--muted-foreground)]">
            Use the search bar above to find DemocracyCraft citizens, companies, jobs, and posts.
          </p>
        ) : (
          <div className="space-y-6">
            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
              <h2 className="font-bold text-sm flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-500" /> People ({people.length})
              </h2>
              {people.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">No matching citizens.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {people.map((p) => (
                    <Link
                      key={p.id}
                      href={`/in/${p.slug}`}
                      className="rounded-lg border border-[var(--border)] p-3 hover:bg-[var(--muted)]"
                    >
                      <p className="font-semibold text-sm">{p.displayName}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{p.headline}</p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
              <h2 className="font-bold text-sm flex items-center gap-2">
                <Building2 className="h-4 w-4 text-emerald-500" /> Companies ({companies.length})
              </h2>
              {companies.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">No matching companies.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {companies.map((c) => (
                    <Link
                      key={c.id}
                      href={`/company/${c.slug}`}
                      className="rounded-lg border border-[var(--border)] p-3 hover:bg-[var(--muted)]"
                    >
                      <p className="font-semibold text-sm">{c.name}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{c.industry}</p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
              <h2 className="font-bold text-sm flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-emerald-500" /> Jobs ({jobs.length})
              </h2>
              {jobs.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">No matching jobs.</p>
              ) : (
                <div className="space-y-2">
                  {jobs.map((j) => (
                    <Link
                      key={j.id}
                      href={`/jobs/${j.id}`}
                      className="block rounded-lg border border-[var(--border)] p-3 hover:bg-[var(--muted)]"
                    >
                      <p className="font-semibold text-sm">{j.title}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {j.company.name} • {j.location}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
              <h2 className="font-bold text-sm flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-500" /> Posts ({posts.length})
              </h2>
              {posts.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">No matching posts.</p>
              ) : (
                <div className="space-y-2">
                  {posts.map((post) => (
                    <div key={post.id} className="rounded-lg border border-[var(--border)] p-3 text-xs">
                      <p className="font-semibold">
                        {post.author.profile?.displayName ?? post.author.username}
                      </p>
                      <p className="mt-1 text-[var(--muted-foreground)]">{post.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
