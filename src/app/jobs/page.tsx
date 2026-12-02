import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Briefcase, MapPin, Building2, BadgeCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const jobs = await prisma.job.findMany({
    where: {
      deletedAt: null,
      isActive: true,
      ...(q.trim()
        ? {
            OR: [
              { title: { contains: q.trim(), mode: "insensitive" } },
              { location: { contains: q.trim(), mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { company: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Briefcase className="h-6 w-6 text-emerald-500" />
              DemocracyCraft Jobs
            </h1>
            <p className="text-xs text-[var(--muted-foreground)]">
              Find in-game careers, commissions, and government roles across Redmont.
            </p>
          </div>
          <form method="GET" className="flex gap-2">
            <input
              name="q"
              defaultValue={q}
              placeholder="Filter by title or town..."
              className="rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Search
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border hover:border-emerald-500/50 transition-colors space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base">{job.title}</h2>
                  <p className="text-xs text-emerald-500 flex items-center gap-1 mt-0.5">
                    <Building2 className="h-3.5 w-3.5" />
                    {job.company.name}
                    {job.company.isVerified && (
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                  </p>
                </div>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                  {job.type.replace("_", " ")}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {job.location}
                </span>
                {job.salaryMin && (
                  <span className="font-semibold text-[var(--foreground)]">
                    {formatCurrency(job.salaryMin)}
                    {job.salaryMax ? ` – ${formatCurrency(job.salaryMax)}` : "+"}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
