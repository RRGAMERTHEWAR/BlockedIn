import { notFound } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { BadgeCheck, Building2, Briefcase, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = await prisma.company.findUnique({
    where: { slug, deletedAt: null },
    include: {
      members: { include: { user: { include: { profile: true } } } },
      jobs: { where: { isActive: true, deletedAt: null }, orderBy: { createdAt: "desc" } },
      posts: { where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  if (!company) {
    notFound();
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden pixel-border">
          <div className="h-32 bg-gradient-to-r from-slate-800 via-emerald-900 to-emerald-700" />
          <div className="p-6 -mt-12 space-y-3">
            <div className="h-20 w-20 rounded-2xl border-4 border-[var(--card)] bg-[var(--muted)] flex items-center justify-center text-emerald-500">
              <Building2 className="h-9 w-9" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{company.name}</h1>
              {company.isVerified && (
                <BadgeCheck className="h-5 w-5 text-emerald-500" />
              )}
            </div>
            {company.tagline && (
              <p className="text-sm text-[var(--foreground)]">{company.tagline}</p>
            )}
            <div className="flex flex-wrap gap-4 text-xs text-[var(--muted-foreground)]">
              <span>{company.industry}</span>
              <span>•</span>
              <span>{company.size}</span>
              {company.valuation && (
                <>
                  <span>•</span>
                  <span className="text-emerald-400 font-semibold">
                    Valuation: {formatCurrency(company.valuation)}
                  </span>
                </>
              )}
            </div>
          </div>
        </section>

        {company.about && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-2">
            <h2 className="font-bold text-base">About</h2>
            <p className="text-sm text-[var(--muted-foreground)] whitespace-pre-line">
              {company.about}
            </p>
          </section>
        )}

        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-emerald-500" />
            Open Roles ({company.jobs.length})
          </h2>
          {company.jobs.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No open roles right now.</p>
          ) : (
            <div className="space-y-3">
              {company.jobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="block rounded-lg border border-[var(--border)] p-4 hover:bg-[var(--muted)]"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{job.title}</h3>
                    <span className="text-xs text-emerald-500 font-medium">
                      {job.salaryMin ? `${formatCurrency(job.salaryMin)}+` : job.type}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1">
                    {job.location} • {job.experienceLevel}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 pixel-border space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-500" />
            Team ({company.members.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {company.members.map((m) => (
              <Link
                key={m.id}
                href={`/in/${m.user.profile?.slug ?? m.userId}`}
                className="rounded-lg border border-[var(--border)] p-3 hover:bg-[var(--muted)]"
              >
                <p className="font-semibold text-sm">
                  {m.user.profile?.displayName ?? m.user.username}
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">{m.role}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
