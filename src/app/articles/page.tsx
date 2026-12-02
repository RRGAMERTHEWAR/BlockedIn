import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const articles = await prisma.article.findMany({
    where: { deletedAt: null, published: true },
    include: { author: { include: { profile: true } } },
    orderBy: { publishedAt: "desc" },
    take: 20,
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-emerald-500" />
            Articles &amp; Newsletters
          </h1>
          <p className="text-xs text-[var(--muted-foreground)]">
            Long-form journalism, economic reports, and policy analysis from DemocracyCraft.
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)] pixel-border">
            No articles published yet.
          </div>
        ) : (
          <div className="space-y-4">
            {articles.map((a) => (
              <article
                key={a.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-1.5"
              >
                <h2 className="font-bold text-lg">{a.title}</h2>
                {a.subtitle && (
                  <p className="text-xs text-[var(--muted-foreground)]">{a.subtitle}</p>
                )}
                <p className="text-xs text-emerald-500">
                  By {a.author.profile?.displayName ?? a.author.username}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
