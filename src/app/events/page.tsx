import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/prisma";
import { Calendar, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({
    where: { deletedAt: null },
    include: {
      organizer: { include: { profile: true } },
      _count: { select: { rsvps: true } },
    },
    orderBy: { startsAt: "asc" },
    take: 24,
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="h-6 w-6 text-emerald-500" />
            DemocracyCraft Events
          </h1>
          <p className="text-xs text-[var(--muted-foreground)]">
            Town halls, auctions, ribbon cuttings, and Discord stage events.
          </p>
        </div>

        {events.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)] pixel-border">
            No upcoming events scheduled yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 pixel-border space-y-2"
              >
                <h2 className="font-bold text-base">{ev.title}</h2>
                <p className="text-xs text-[var(--muted-foreground)] line-clamp-2">
                  {ev.description}
                </p>
                <div className="flex flex-wrap gap-3 text-xs text-[var(--muted-foreground)] pt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                    {ev.location}
                  </span>
                  <span>{ev._count.rsvps} attending</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
