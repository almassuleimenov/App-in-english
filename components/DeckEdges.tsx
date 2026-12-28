const CARDS_PER_EDGE = 10;

/** Карточки под верхней. Один край стопки равен десяти оставшимся словам. */
export function DeckEdges({ remaining, step = 3 }: { remaining: number; step?: number }) {
  const count = remaining > 1 ? Math.max(1, Math.ceil(remaining / CARDS_PER_EDGE) - 1) : 0;
  return Array.from({ length: count }, (_, i) => count - i).map((depth) => (
    <span
      key={depth}
      aria-hidden
      className="absolute inset-0 rounded-card bg-card shadow-card transition-transform duration-250 ease-settle"
      style={{
        transform: `translate(${(((depth * 3) % 5) - 2) * 1.3}px, ${depth * step}px) rotate(${(((depth * 7) % 5) - 2) * 0.5}deg)`,
      }}
    />
  ));
}
