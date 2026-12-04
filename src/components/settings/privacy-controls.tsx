"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function PrivacyControls({
  initialIsPublic,
  initialShowEconomy,
}: {
  initialIsPublic: boolean;
  initialShowEconomy: boolean;
}) {
  const router = useRouter();
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [showEconomy, setShowEconomy] = useState(initialShowEconomy);
  const [saving, setSaving] = useState(false);

  async function save(nextPublic: boolean, nextEconomy: boolean) {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isPublic: nextPublic,
          showEconomyWidget: nextEconomy,
        }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3 text-xs">
      <label className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 cursor-pointer">
        <span>Public Profile (visible in search &amp; directory)</span>
        <input
          type="checkbox"
          disabled={saving}
          checked={isPublic}
          onChange={(e) => {
            setIsPublic(e.target.checked);
            save(e.target.checked, showEconomy);
          }}
        />
      </label>

      <label className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 cursor-pointer">
        <span>Show DemocracyCraft Economy Widget (Net Worth)</span>
        <input
          type="checkbox"
          disabled={saving}
          checked={showEconomy}
          onChange={(e) => {
            setShowEconomy(e.target.checked);
            save(isPublic, e.target.checked);
          }}
        />
      </label>
    </div>
  );
}
