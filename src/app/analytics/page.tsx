import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { BarChart3, Eye, Users, FileText } from "lucide-react";
import { AnalyticsChart } from "@/components/analytics/analytics-chart";


export default async function AnalyticsPage() {
  const session = await auth();

  const [postStats, profileViews, followers] = session?.user?.id
    ? await Promise.all([
        prisma.post.aggregate({
          where: { authorId: session.user.id, deletedAt: null },
          _sum: { impressions: true },
          _count: true,
        }),
        prisma.profileView.count({
          where: { profile: { userId: session.user.id } },
        }),
        prisma.follow.count({
          where: { followingId: session.user.id },
        }),
      ])
    : [{ _sum: { impressions: 0 }, _count: 0 }, 0, 0];

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-emerald-500" />
          Creator &amp; Profile Analytics
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border">
            <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
              <FileText className="h-4 w-4 text-emerald-500" />
              <span>Post Impressions</span>
            </div>
            <p className="mt-2 text-2xl font-bold">
              {postStats._sum.impressions ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border">
            <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
              <Eye className="h-4 w-4 text-emerald-500" />
              <span>Profile Views</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{profileViews}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border">
            <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
              <Users className="h-4 w-4 text-emerald-500" />
              <span>Followers</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{followers}</p>
          </div>
        </div>

        <AnalyticsChart
          data={[
            { name: "Impressions", value: postStats._sum.impressions ?? 0 },
            { name: "Profile Views", value: profileViews },
            { name: "Followers", value: followers },
          ]}
        />
      </div>
    </AppShell>
  );
}
