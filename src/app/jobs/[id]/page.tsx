import { notFound } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { Building2, MapPin, BadgeCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const job = await prisma.job.findUnique({
    where: { id, deletedAt: null },
    include: { company: true },
  });
  if (!job) notFound();

  const existingApp = session?.user?.id
    ? await prisma.application.findUnique({
        where: {
          jobId_applicantId: { jobId: job.id, applicantId: session.user.id },
        },
      })
    : null;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 pixel-border space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold">{job.title}</h1>
            <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
              {job.type.replace("_", " ")}
            </span>
          </div>
          <Link
            href={`/company/${job.company.slug}`}
            className="inline-flex items-center gap-1.5 text-sm text-emerald-500 hover:underline"
          >
            <Building2 className="h-4 w-4" />
            {job.company.name}
            {job.company.isVerified && <BadgeCheck className="h-4 w-4" />}
          </Link>
          <div className="flex flex-wrap gap-4 text-xs text-[var(--muted-foreground)] pt-1">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {job.location}
            </span>
            <span>Level: {job.experienceLevel}</span>
            {job.salaryMin && (
              <span className="font-semibold text-[var(--foreground)]">
                Pay: {formatCurrency(job.salaryMin)}
                {job.salaryMax ? ` – ${formatCurrency(job.salaryMax)}` : "+"}
              </span>
            )}
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-4 space-y-2">
          <h2 className="font-bold text-sm">Role Description</h2>
          <p className="text-sm text-[var(--muted-foreground)] whitespace-pre-line leading-relaxed">
            {job.description}
          </p>
        </div>

        <div className="border-t border-[var(--border)] pt-4">
          {existingApp ? (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400 font-medium">
              You have applied to this role (Status: {existingApp.status}).
            </div>
          ) : session?.user ? (
            <form
              action={`/api/jobs/${job.id}/apply`}
              method="POST"
              className="space-y-3"
            >
              <button
                type="submit"
                className="rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Easy Apply with CraftedIn Profile
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              className="inline-block rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Sign in with Discord to Apply
            </Link>
          )}
        </div>
      </div>
    </AppShell>
  );
}
