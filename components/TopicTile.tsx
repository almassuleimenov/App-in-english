import Link from "next/link";
import type { CSSProperties } from "react";
import { WORDS_PER_TOPIC, type Topic } from "@/lib/topics";
import { DeckEdges } from "./DeckEdges";
import { TOPIC_ICONS } from "./topic-icons";

interface TopicTileProps {
  topic: Topic;
  known: number;
  ready: boolean;
}

export function TopicTile({ topic, known, ready }: TopicTileProps) {
  const longest = Math.max(...topic.title.split(" ").map((part) => part.length));
  const Icon = TOPIC_ICONS[topic.slug];
  return (
    <Link href={`/topic/${topic.slug}`} prefetch={false} className="pressable relative flex min-w-0 rounded-card">
      <DeckEdges remaining={WORDS_PER_TOPIC - known} step={2} />
      <span className="@container relative flex min-h-44 w-full flex-col rounded-card bg-card p-3.5 text-card-ink shadow-card">
        <span className="flex items-start justify-between">
          <span className={`font-display text-lg leading-6 tabular-nums transition-opacity duration-250 ease-settle ${known > 0 ? "font-semibold" : ""} ${ready ? "" : "opacity-0"}`}>
            {known} / {WORDS_PER_TOPIC}
          </span>
          <Icon aria-hidden size={24} strokeWidth={1.75} />
        </span>
        <span className="tile-title-size mt-auto pt-4 font-display leading-[1.15] font-semibold tracking-[-0.01em] text-balance"
          style={{ "--longest": longest } as CSSProperties}
        >
          {topic.title}
        </span>
        <span lang="en" className="mt-1 text-sm leading-tight">
          {topic.titleEn}
        </span>
      </span>
    </Link>
  );
}
