import { Check } from "lucide-react";
import Link from "next/link";
import { DeckEdges } from "@/components/DeckEdges";
import { WORDS_PER_PART, type TopicSlug } from "@/lib/topics";

interface PartTileProps {
  slug: TopicSlug;
  part: number;
  known: number;
  ready: boolean;
}

export function PartTile({ slug, part, known, ready }: PartTileProps) {
  return (
    <Link href={`/topic/${slug}/${part}`} prefetch={false} className="pressable relative block rounded-card">
      <DeckEdges remaining={WORDS_PER_PART - known} />
      <span className="relative flex min-h-18 items-center justify-between rounded-card bg-card px-4.5 text-card-ink shadow-card">
        <span className="font-display text-[1.375rem] font-semibold tracking-[-0.01em]">Часть {part}</span>
        <span className={`flex items-center gap-2 font-display text-lg tabular-nums ${known > 0 ? "font-semibold" : ""} ${ready ? "" : "opacity-0"}`}>
          {known === WORDS_PER_PART && <Check aria-hidden size={22} strokeWidth={2.25} className="text-known dark:text-card-ink" />}
          {known} / {WORDS_PER_PART}
        </span>
      </span>
    </Link>
  );
}
