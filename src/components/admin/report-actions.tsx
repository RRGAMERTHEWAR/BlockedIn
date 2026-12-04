"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ReportActions({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function updateStatus(status: "RESOLVED" | "DISMISSED") {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, status }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={loading}
        onClick={() => updateStatus("RESOLVED")}
        className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
      >
        Resolve
      </button>
      <button
        type="button"
        disabled={loading}
        onClick={() => updateStatus("DISMISSED")}
        className="rounded border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium hover:bg-[var(--muted)] disabled:opacity-50"
      >
        Dismiss
      </button>
    </div>
  );
}
