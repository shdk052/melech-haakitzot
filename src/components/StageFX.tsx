export interface FloatingFXItem {
  id: string;
  symbol: string;
  leftPercent: number;
  delayMs: number;
  durationMs: number;
  sizePx: number;
}

interface StageFXProps {
  items: FloatingFXItem[];
}

export function StageFX({ items }: StageFXProps) {
  if (items.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {items.map((item) => (
        <span
          key={item.id}
          className="absolute bottom-20 animate-stage-float select-none"
          style={{
            left: `${item.leftPercent}%`,
            fontSize: `${item.sizePx}px`,
            animationDelay: `${item.delayMs}ms`,
            animationDuration: `${item.durationMs}ms`,
          }}
        >
          {item.symbol}
        </span>
      ))}
    </div>
  );
}
