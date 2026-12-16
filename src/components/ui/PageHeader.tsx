type Props = {
  title: string;
  description?: string;
  tip?: number;
  bordered?: boolean;
  children?: React.ReactNode;
};

export function PageHeader({
  title,
  description,
  bordered,
  children,
}: Props) {
  return (
    <header
      className={`wrap pt-12 md:pt-16 pb-8 ${bordered ? "border-b border-[var(--line)]" : ""}`}
    >
      <h1 className="font-serif font-bold text-[clamp(36px,5vw,52px)] leading-[1.1] m-0 mb-3 tracking-[-0.035em] text-balance">
        {title}
      </h1>
      {description && (
        <p className="text-[18px] leading-relaxed text-[var(--mute)] max-w-[36em] m-0">
          {description}
        </p>
      )}
      {children}
    </header>
  );
}
