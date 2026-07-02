"use client";

import { useEffect } from "react";

type RecentlyViewedItem = {
  id: string;
  title: string;
  type: "task" | "provider";
  url: string;
  subtitle?: string;
};

export function RecentlyViewedTracker({ item }: { item: RecentlyViewedItem }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const key =
      item.type === "task" ? "recentlyViewedTasks" : "recentlyViewedProviders";

    try {
      const stored = window.localStorage.getItem(key);
      const existing = stored ? JSON.parse(stored) : [];
      const next = [
        { ...item, viewedAt: Date.now() },
        ...existing.filter(
          (entry: RecentlyViewedItem & { viewedAt?: number }) =>
            entry.id !== item.id,
        ),
      ].slice(0, 5);

      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, [item]);

  return null;
}
