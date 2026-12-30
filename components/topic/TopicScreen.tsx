"use client";

import { TopBar } from "@/components/study/TopBar";
import { useProgress } from "@/lib/progress";
import { PARTS, partOf, type Topic } from "@/lib/topics";
import type { Word } from "@/lib/types";
import { LearnedWords } from "./LearnedWords";
import { PartTile } from "./PartTile";

export function TopicScreen({ topic, words }: { topic: Topic; words: Word[] }) {
  const progress = useProgress();
  const isKnown = ({ id }: Word) => progress?.[id] === "known";
  const learned = words.filter(isKnown);

  return (
    <main className="mx-auto max-w-[480px] px-safe-4 pt-safe-2 pb-safe-12">
      <TopBar backHref={`/#${topic.slug}`} backLabel="Назад к темам" done={learned.length} total={words.length} />
      <h1 className="mt-3 font-display text-[2rem] leading-[1.05] font-semibold tracking-[-0.02em] text-balance">{topic.title}</h1>
      <ol aria-label="Части темы" className="mt-5 grid gap-4 px-1">
        {PARTS.map((part) => (
          <li key={part}>
            <PartTile slug={topic.slug} part={part} known={partOf(words, part).filter(isKnown).length} ready={progress !== null} />
          </li>
        ))}
      </ol>
      {progress && <LearnedWords words={learned} />}
    </main>
  );
}
