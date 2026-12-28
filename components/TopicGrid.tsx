"use client";

import { countKnown, useProgress } from "@/lib/progress";
import { TOPICS, TOTAL_WORDS } from "@/lib/topics";
import { ProgressBar } from "./ProgressBar";
import { TopicTile } from "./TopicTile";

export function TopicGrid() {
  const progress = useProgress();
  const { total, byTopic } = countKnown(progress ?? {});

  return (
    <main className="mx-auto max-w-[480px] px-safe-4 pt-safe-6 pb-safe-12">
      <h1 className="sr-only">Слова для IELTS</h1>
      <section aria-label="Общий прогресс">
        <p className="flex items-baseline gap-2 font-display tracking-[-0.03em] tabular-nums">
          <span className={`text-[4rem] leading-none font-semibold transition-opacity duration-250 ease-settle ${progress ? "" : "opacity-0"}`}>{total}</span>
          <span className="text-[2rem] leading-none">/ {TOTAL_WORDS}</span>
        </p>
        <p className="mt-1 text-lg">слов для IELTS выучено</p>
        <ProgressBar value={total} max={TOTAL_WORDS} label="Выучено слов" className="mt-3.5" />
      </section>
      <ul aria-label="Темы" className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9">
        {TOPICS.map((topic) => (
          <li key={topic.slug} id={topic.slug} className="scroll-mt-40 grid min-w-0">
            <TopicTile topic={topic} known={byTopic[topic.slug] ?? 0} ready={progress !== null} />
          </li>
        ))}
      </ul>
    </main>
  );
}
