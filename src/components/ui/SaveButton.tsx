"use client";

import { useAuth } from "@/lib/auth";

type Props = {
  articleId: string;
  onNeedSignIn?: () => void;
};

export function SaveButton({ articleId, onNeedSignIn }: Props) {
  const { user, toggleSaveArticle, isSaved } = useAuth();
  const saved = isSaved(articleId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      className={`inline-flex items-center gap-1.5 min-h-9 px-4 border text-[13px] font-medium rounded-full ${
        saved
          ? "bg-[var(--ink)] text-white border-[var(--ink)]"
          : "border-[var(--line)] text-[var(--ink)] hover:border-[var(--ink)]"
      }`}
      onClick={() => {
        if (!user) {
          onNeedSignIn?.();
          window.dispatchEvent(new CustomEvent("unstructured:signin"));
          return;
        }
        toggleSaveArticle(articleId);
      }}
    >
      {saved ? "Saved" : "Save"}
    </button>
  );
}
