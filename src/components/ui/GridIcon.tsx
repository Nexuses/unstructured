type Props = {
  tip?: number;
  className?: string;
};

/** Nine-block logo grid mark; one block tipped out in blue. */
export function GridIcon({ tip = 8, className = "w-[30px] h-[30px]" }: Props) {
  const blocks = Array.from({ length: 9 }, (_, i) => {
    const x = (i % 3) * 10 + 1;
    const y = Math.floor(i / 3) * 10 + 1;
    if (i === tip) {
      return (
        <rect
          key={i}
          x={x + 0.6}
          y={y + 0.9}
          width="8"
          height="8"
          rx="1.8"
          transform={`rotate(-28 ${x + 4.6} ${y + 4.9})`}
          style={{ fill: "var(--gh, var(--blue))" }}
        />
      );
    }
    return (
      <rect
        key={i}
        x={x}
        y={y}
        width="8"
        height="8"
        rx="1.8"
        style={{ fill: "var(--gt, currentColor)" }}
      />
    );
  });

  return (
    <svg className={className} viewBox="0 0 30 30" aria-hidden="true">
      {blocks}
    </svg>
  );
}
