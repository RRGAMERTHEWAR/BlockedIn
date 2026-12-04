"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export function useLiveCounts() {
  const { data: session } = useSession();
  const [counts, setCounts] = useState({
    unreadNotifications: 0,
    unreadMessages: 0,
  });

  useEffect(() => {
    if (!session?.user?.id) return;
    const es = new EventSource("/api/notifications/stream");
    es.addEventListener("counts", (event) => {
      try {
        const data = JSON.parse((event as MessageEvent).data);
        setCounts({
          unreadNotifications: data.unreadNotifications ?? 0,
          unreadMessages: data.unreadMessages ?? 0,
        });
      } catch {
        // ignore malformed event
      }
    });
    return () => es.close();
  }, [session?.user?.id]);

  return counts;
}
