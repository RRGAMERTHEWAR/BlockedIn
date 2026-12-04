import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PrivacyControls } from "@/components/settings/privacy-controls";
import { DeleteAccountButton } from "@/components/settings/delete-account-button";
import { Settings, Download, Shield } from "lucide-react";


export default async function SettingsPage() {
  const session = await auth();
  const profile = session?.user?.id
    ? await prisma.profile.findUnique({ where: { userId: session.user.id } })
    : null;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="h-6 w-6 text-emerald-500" />
          Settings &amp; Privacy
        </h1>

        {!session?.user ? (
          <p className="text-sm text-[var(--muted-foreground)]">
            Sign in with Discord to manage your settings.
          </p>
        ) : (
          <div className="space-y-4">
            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Shield className="h-4 w-4 text-emerald-500" />
                <span>Linked Discord Account</span>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">
                Signed in as <strong>{session.user.name}</strong> (Discord ID:{" "}
                <span className="font-mono">{session.user.discordId}</span>)
              </p>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
              <h2 className="font-bold text-sm">Visibility &amp; Privacy</h2>
              {profile && (
                <PrivacyControls
                  initialIsPublic={profile.isPublic}
                  initialShowEconomy={profile.showEconomyWidget}
                />
              )}
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-3">
              <h2 className="font-bold text-sm">Data &amp; Privacy (GDPR)</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Download a full JSON copy of your BlockedIn profile, experiences, and posts.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/api/settings/export"
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--muted)]"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-500" />
                  Export My Data (JSON)
                </Link>
                <DeleteAccountButton />
              </div>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
