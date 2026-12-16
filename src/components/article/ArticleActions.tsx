"use client";

import { useState } from "react";
import { SaveButton } from "@/components/ui/SaveButton";

const PLATFORMS = [
  ["whatsapp", "WhatsApp"],
  ["linkedin", "LinkedIn"],
  ["x", "X"],
  ["facebook", "Facebook"],
] as const;

function trackedPageUrl(medium: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("utm_source", process.env.NEXT_PUBLIC_UTM_SOURCE || "unstructured");
  url.searchParams.set("utm_medium", medium);
  return url.toString();
}

function platformHref(medium: (typeof PLATFORMS)[number][0], pageUrl: string, title: string) {
  const encoded = encodeURIComponent(pageUrl);
  if (medium === "whatsapp") {
    return `https://wa.me/?text=${encodeURIComponent(`${title} ${pageUrl}`)}`;
  }
  if (medium === "linkedin") {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`;
  }
  if (medium === "x") {
    return `https://twitter.com/intent/tweet?url=${encoded}&text=${encodeURIComponent(title)}`;
  }
  return `https://www.facebook.com/sharer/sharer.php?u=${encoded}`;
}

export function ArticleActions({ articleId, title }: { articleId: string; title: string }) {
  const [shareMsg, setShareMsg] = useState("");

  function flash(message: string) {
    setShareMsg(message);
    window.setTimeout(() => setShareMsg(""), 2000);
  }

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flash("Link copied");
    } catch {
      flash("Copy the URL from the address bar");
    }
  }

  function openPlatform(medium: (typeof PLATFORMS)[number][0]) {
    const pageUrl = trackedPageUrl(medium);
    window.open(platformHref(medium, pageUrl, title), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex gap-2 ml-auto items-center flex-wrap">
      <SaveButton articleId={articleId} />
      <button
        type="button"
        className="inline-flex items-center gap-1.5 min-h-10 px-3.5 border-[1.5px] border-[var(--line)] text-[13px] font-semibold hover:border-[var(--ink)]"
        onClick={share}
      >
        Share
      </button>
      {PLATFORMS.map(([medium, label]) => (
        <button
          key={medium}
          type="button"
          className="inline-flex items-center gap-1.5 min-h-10 px-3.5 border-[1.5px] border-[var(--line)] text-[13px] font-semibold hover:border-[var(--ink)]"
          onClick={() => openPlatform(medium)}
        >
          {label}
        </button>
      ))}
      {shareMsg && (
        <span className="text-[12.5px] font-semibold text-[var(--acc)]">{shareMsg}</span>
      )}
    </div>
  );
}
