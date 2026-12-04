"use client";

import { useState } from "react";

const STATUSES = ["APPLIED", "REVIEWING", "INTERVIEW", "OFFER", "REJECTED"] as const;

interface ApplicationItem {
  id: string;
  status: string;
  jobTitle: string;
  applicantName: string;
}

export function AtsBoard({ initialApps }: { initialApps: ApplicationItem[] }) {
  const [apps, setApps] = useState(initialApps);

  async function moveStatus(id: string, status: string) {
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
      {STATUSES.map((col) => {
        const colApps = apps.filter((a) => a.status === col);
        return (
          <div
            key={col}
            className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/50 p-3 space-y-2"
          >
            <h3 className="text-xs font-bold tracking-wide text-emerald-500">
              {col} ({colApps.length})
            </h3>
            <div className="space-y-2">
              {colApps.map((app) => (
                <div
                  key={app.id}
                  className="rounded-md border border-[var(--border)] bg-[var(--card)] p-2.5 text-xs space-y-1.5"
                >
                  <p className="font-semibold">{app.applicantName}</p>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    {app.jobTitle}
                  </p>
                  <select
                    value={app.status}
                    onChange={(e) => moveStatus(app.id, e.target.value)}
                    className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-1.5 py-1 text-[11px]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
