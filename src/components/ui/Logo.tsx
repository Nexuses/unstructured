import Link from "next/link";

type Props = {
  className?: string;
  href?: string | false;
  variant?: "header" | "footer" | "mark";
};

function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="shrink-0 block"
    >
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => {
          const tipped = row === 2 && col === 2;
          return (
            <rect
              key={`${col}-${row}`}
              x={col * 10 + 2}
              y={row * 10 + 2}
              width="8"
              height="8"
              rx="1.5"
              fill={tipped ? "var(--lb)" : "var(--lk)"}
              transform={tipped ? "rotate(-22 26 26)" : undefined}
            />
          );
        }),
      )}
    </svg>
  );
}

/** Brand lockup: mark + wordmark + tagline under the wordmark. */
export function Logo({ className = "", href = "/", variant = "header" }: Props) {
  const markSize = variant === "footer" ? 26 : variant === "mark" ? 22 : 28;
  const tagline =
    process.env.NEXT_PUBLIC_TAGLINE || "Unlocking The Magic Of Learning";

  const inner = (
    <span
      className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}
      aria-label="Unstructured"
    >
      <Mark size={markSize} />
      {variant !== "mark" && (
        <span className="min-w-0 flex flex-col gap-0.5">
          <span
            className={`font-serif font-bold tracking-[-0.03em] text-[var(--lk)] leading-none ${
              variant === "footer" ? "text-[20px]" : "text-[22px] md:text-[24px]"
            }`}
          >
            Unstructured
          </span>
          {variant === "header" && (
            <span className="text-[10px] md:text-[11px] leading-tight tracking-[0.02em] text-[var(--lt,#757575)] font-sans font-medium">
              {tagline}
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (href === false) return inner;
  return (
    <Link href={href} className="logo inline-flex items-center min-w-0">
      {inner}
    </Link>
  );
}
