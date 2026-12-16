"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function SchedulePing() {
  const router = useRouter();
  useEffect(() => {
    const key = "cms-promote-at";
    const previous = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - previous < 10 * 60 * 1000) return;
    sessionStorage.setItem(key, String(Date.now()));
    fetch("/api/cms/promote", { method: "POST" })
      .then((response) => response.json())
      .then((data: { published?: number; trendingUpdated?: boolean }) => {
        if ((data.published && data.published > 0) || data.trendingUpdated) router.refresh();
      })
      .catch(() => undefined);
  }, [router]);
  return null;
}
