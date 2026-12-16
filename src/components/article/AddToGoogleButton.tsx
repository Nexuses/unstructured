/**
 * Preferred-source button. Shown only when the public flag is on and a
 * publisher id or explicit preference URL is set. Hidden entirely otherwise —
 * we do not load an unknown script.
 */
function flagOn(value: string | undefined) {
  return ["true", "1", "yes"].includes((value || "").trim().toLowerCase());
}

export function AddToGoogleButton() {
  const enabled = flagOn(process.env.NEXT_PUBLIC_GOOGLE_PREFERRED_SOURCE_ENABLED);
  const publisherId = (
    process.env.NEXT_PUBLIC_GOOGLE_PREFERRED_SOURCE_PUBLISHER_ID ||
    process.env.NEXT_PUBLIC_GOOGLE_PREFERRED_SOURCE_ID ||
    process.env.NEXT_PUBLIC_GOOGLE_PUBLISHER_ID ||
    ""
  ).trim();
  const customUrl = (process.env.NEXT_PUBLIC_GOOGLE_PREFERRED_SOURCE_URL || "").trim();
  const label =
    (process.env.NEXT_PUBLIC_GOOGLE_PREFERRED_SOURCE_LABEL || "").trim() ||
    "Add as a preferred source on Google";

  if (!enabled || (!publisherId && !customUrl)) return null;

  const href =
    customUrl ||
    `https://www.google.com/preferences/source?q=${encodeURIComponent(publisherId)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-google-preferred-source="true"
      data-publisher-id={publisherId || undefined}
      className="inline-flex items-center min-h-10 px-3.5 border-[1.5px] border-[var(--line)] text-[13px] font-semibold hover:border-[var(--ink)]"
    >
      {label}
    </a>
  );
}
