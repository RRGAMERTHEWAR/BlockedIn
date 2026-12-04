import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ShieldAlert, Users, Building2, Flag } from "lucide-react";
import { ReportActions } from "@/components/admin/report-actions";


export default async function AdminPage() {
  const session = await auth();
  const isAdmin =
    session?.user?.systemRole &&
    ["OWNER", "ADMIN", "MODERATOR"].includes(session.user.systemRole);

  if (!isAdmin) {
    return (
      <AppShell>
        <div className="mx-auto max-w-xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center pixel-border">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-400" />
          <h1 className="mt-3 text-lg font-bold">Access Denied</h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Moderator, Admin, or Owner permissions are required.
          </p>
        </div>
      </AppShell>
    );
  }

  const [usersCount, companiesCount, openReports, auditLogs] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.company.count({ where: { deletedAt: null } }),
    prisma.report.findMany({
      where: { status: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-emerald-500" />
          Admin &amp; Moderation Console
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border">
            <p className="text-xs text-[var(--muted-foreground)] flex items-center gap-1.5">
              <Users className="h-4 w-4 text-emerald-500" /> Total Citizens
            </p>
            <p className="mt-1 text-2xl font-bold">{usersCount}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border">
            <p className="text-xs text-[var(--muted-foreground)] flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-emerald-500" /> Companies
            </p>
            <p className="mt-1 text-2xl font-bold">{companiesCount}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 pixel-border">
            <p className="text-xs text-[var(--muted-foreground)] flex items-center gap-1.5">
              <Flag className="h-4 w-4 text-amber-400" /> Open Reports
            </p>
            <p className="mt-1 text-2xl font-bold">{openReports.length}</p>
          </div>
        </div>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
          <h2 className="font-bold text-sm">Open Reports Queue</h2>
          {openReports.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No open reports.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {openReports.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded border border-[var(--border)] p-3"
                >
                  <div>
                    <span className="font-semibold">{r.targetType}</span> — {r.reason}
                  </div>
                  <ReportActions reportId={r.id} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
          <h2 className="font-bold text-sm">Recent Audit Log</h2>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No audit events recorded yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="rounded border border-[var(--border)] p-2.5">
                  <span className="font-semibold">{log.action}</span> — {log.target}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
