import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { Calendar, MapPin, Users } from "lucide-react";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id, deletedAt: null },
    include: {
      organizer: { include: { profile: true } },
      rsvps: { include: { user: { include: { profile: true } } } },
    },
  });

  if (!event) notFound();

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 pixel-border space-y-5">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{event.title}</h1>
          <div className="flex flex-wrap gap-4 text-xs text-[var(--muted-foreground)]">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-emerald-500" />
              {new Date(event.startsAt).toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-emerald-500" />
              {event.location}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-emerald-500" />
              {event.rsvps.length} RSVPs
            </span>
          </div>
        </div>

        <p className="text-sm text-[var(--muted-foreground)] whitespace-pre-line">
          {event.description}
        </p>

        <div className="border-t border-[var(--border)] pt-4">
          <p className="text-xs text-[var(--muted-foreground)]">
            Organized by{" "}
            <strong className="text-[var(--foreground)]">
              {event.organizer.profile?.displayName ?? event.organizer.username}
            </strong>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
