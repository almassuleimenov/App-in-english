"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react-sync";
import { MAX_GAP } from "@/lib/session";

const EASE = [0.33, 1, 0.68, 1] as const;

/** Красные закладки на краю стопки: чем выше закладка, тем скорее вернётся слово. */
export function ReturnTabs({ cards }: { cards: { id: string; distance: number }[] }) {
  const still = useReducedMotion() ?? false;
  return (
    <div aria-hidden className="absolute inset-y-5 right-0 w-0" data-testid="tabs">
      <AnimatePresence>
        {cards.map(({ id, distance }) => (
          <motion.span
            key={id}
            className="absolute -right-3.5 h-[7%] w-10 rounded-[5px] bg-unknown"
            initial={{ x: still ? 0 : -14, opacity: still ? 0 : 1, top: `${topFor(distance)}%` }}
            animate={{ x: 0, opacity: 1, top: `${topFor(distance)}%` }}
            exit={{ x: still ? 0 : -14, opacity: still ? 0 : 1 }}
            transition={{ duration: still ? 0.01 : 0.25, ease: EASE }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

function topFor(distance: number): number {
  return ((Math.min(distance, MAX_GAP + 1) - 1) / MAX_GAP) * 92;
}
