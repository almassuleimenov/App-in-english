"use client";

import { useMemo, useState } from "react";
import { readProgress, saveStatuses, useProgress } from "@/lib/progress";
import type { Topic } from "@/lib/topics";
import type { Word } from "@/lib/types";
import { Session } from "./Session";
import { StudyLayout } from "./StudyLayout";
import { TopicDone } from "./TopicDone";

interface StudyScreenProps {
  topic: Topic;
  words: Word[];
}

interface Run {
  number: number;
  ids: readonly string[];
  /** Для обычного занятия это вся тема, для повтора только взятые слова. */
  total: number;
}

export function StudyScreen(props: StudyScreenProps) {
  const ready = useProgress() !== null;
  return ready ? <StudyFlow {...props} /> : <StudyLayout />;
}

function StudyFlow({ topic, words }: StudyScreenProps) {
  const byId = useMemo(() => new Map(words.map((word) => [word.id, word])), [words]);
  const allIds = useMemo(() => words.map((word) => word.id), [words]);
  const [run, setRun] = useState<Run>(() => {
    const progress = readProgress();
    return { number: 0, ids: allIds.filter((id) => progress[id] !== "known"), total: allIds.length };
  });

  const start = (ids: readonly string[]) => setRun(({ number }) => ({ number: number + 1, ids, total: ids.length }));
  const restart = () => {
    saveStatuses(Object.fromEntries(allIds.map((id) => [id, "new"])));
    start(allIds);
  };

  if (run.ids.length === 0) return <TopicDone topic={topic} onRepeat={() => start(allIds)} />;
  return <Session key={run.number} title={topic.title} backHref={`/#${topic.slug}`} words={byId} ids={run.ids} total={run.total} onRepeat={start} onRestart={restart} />;
}
