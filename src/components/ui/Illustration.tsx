import Image from "next/image";
import { imageForSeed } from "@/lib/images";

type Props = {
  seed: string;
  className?: string;
  alt?: string;
  priority?: boolean;
};

/** Real education photography (Unsplash) keyed by article image seed. */
export function Illustration({
  seed,
  className = "",
  alt = "",
  priority = false,
}: Props) {
  const src = imageForSeed(seed);

  return (
    <div
      className={`ill relative overflow-hidden bg-[var(--soft)] ${className}`}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <Image
        src={src}
        alt={alt || ""}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover"
        priority={priority}
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(4,15,33,0.18)] to-transparent"
        aria-hidden
      />
    </div>
  );
}
