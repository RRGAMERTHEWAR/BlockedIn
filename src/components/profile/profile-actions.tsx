"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, UserCheck, Eye, ThumbsUp } from "lucide-react";

export function ConnectFollowButtons({
  targetUserId,
  initialConnected,
  initialPending,
  initialFollowing,
}: {
  targetUserId: string;
  initialConnected: boolean;
  initialPending: boolean;
  initialFollowing: boolean;
}) {
  const router = useRouter();
  const [connected, setConnected] = useState(initialConnected);
  const [pending, setPending] = useState(initialPending);
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  async function handleConnect() {
    setLoading(true);
    try {
      const res = await fetch("/api/network/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      if (res.ok) {
        setPending(true);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleFollow() {
    setLoading(true);
    try {
      const res = await fetch("/api/network/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      if (res.ok) {
        const data = await res.json();
        setFollowing(data.following);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {connected ? (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
          <UserCheck className="h-3.5 w-3.5" /> Connected
        </span>
      ) : pending ? (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--muted)] px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)]">
          Request Pending
        </span>
      ) : (
        <button
          type="button"
          onClick={handleConnect}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          <UserPlus className="h-3.5 w-3.5" /> Connect
        </button>
      )}

      <button
        type="button"
        onClick={handleFollow}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--muted)]"
      >
        <Eye className="h-3.5 w-3.5" /> {following ? "Following" : "Follow"}
      </button>
    </div>
  );
}

export function EndorseSkillButton({
  skillId,
  initialCount,
  initialEndorsed,
}: {
  skillId: string;
  initialCount: number;
  initialEndorsed: boolean;
}) {
  const [count, setCount] = useState(initialCount);
  const [endorsed, setEndorsed] = useState(initialEndorsed);

  async function toggle() {
    const res = await fetch("/api/profile/endorse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skillId }),
    });
    if (res.ok) {
      const data = await res.json();
      setEndorsed(data.endorsed);
      setCount((c) => (data.endorsed ? c + 1 : Math.max(0, c - 1)));
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium border transition-colors ${
        endorsed
          ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
          : "border-[var(--border)] hover:bg-[var(--muted)] text-[var(--muted-foreground)]"
      }`}
    >
      <ThumbsUp className="h-3 w-3" />
      <span>{count}</span>
    </button>
  );
}
