"use client";

import { AnimatePresence } from "motion/react-sync";
import { useEffect, useReducer, useState } from "react";
import { DeckEdges } from "@/components/DeckEdges";
import { readProgress, saveStatuses } from "@/lib/progress";
import { createSession, randomGap, returningCards, sessionReducer, type Direction } from "@/lib/session";
import type { Word } from "@/lib/types";
import { Result } from "./Result";
import { ReturnTabs } from "./ReturnTabs";
import { ACTION, StudyLayout } from "./StudyLayout";
import { SwipeCard } from "./SwipeCard";
import { TopBar, UndoButton } from "./TopBar";

interface SessionProps {
  title: string;
  part: number;
  backHref: string;
  words: ReadonlyMap<string, Word>;
  ids: readonly string[];
  total: number;
  onRepeat: (ids: string[]) => void;
  onRestart: () => void;
}

/** Подсказки первого занятия. Каждая показывается в тот момент, когда она нужна. */
function firstHint({ flipped, answered, answers }: { flipped: boolean; answered: boolean; answers: number }): string {
  if (answers > 1) return "";
  if (answered) return "Красная закладка: слово вернётся";
  if (flipped) return "";
  return answers === 0 ? "Перевод: нажмите на карточку" : "Смахните: вправо знаю, влево нет";
}

export function Session({ title, part, backHref, words, ids, total, onRepeat, onRestart }: SessionProps) {
  const [session, dispatch] = useReducer(sessionReducer, null, () => createSession(ids, readProgress(), total));
  const [firstVisit] = useState(() => Object.keys(readProgress()).length === 0);
  const { queue, flipped, pendingGap, statuses, firstAnswers, turn, enterFrom, exitTo, history } = session;
  const answered = pendingGap !== null;
  const word = queue.length > 0 ? words.get(queue[0]) : undefined;

  useEffect(() => saveStatuses(statuses), [statuses]);

  const flip = () => dispatch({ type: "flip" });
  const know = () => dispatch({ type: "know" });
  const dontKnow = () => dispatch({ type: "dontKnow", gap: randomGap() });
  const next = (direction: Direction) => dispatch({ type: "next", direction });
  const undo = history.length > 0 ? () => dispatch({ type: "undo" }) : undefined;
  const swipe = (direction: Direction) => {
    if (answered) next(direction);
    else if (direction === 1) know();
    else dontKnow();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (event.key === "ArrowRight") swipe(1);
      else if (event.key === "ArrowLeft") swipe(-1);
      else if (event.key === " " && !(event.target instanceof HTMLButtonElement)) flip();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const top = (
    <TopBar backHref={backHref} backLabel="Назад к частям" done={total - queue.length} total={total}>
      <UndoButton onUndo={undo} />
    </TopBar>
  );

  if (!word) {
    return (
      <StudyLayout>
        {top}
        <Result title={title} part={part} words={words} backHref={backHref} firstAnswers={firstAnswers} onRepeat={onRepeat} onRestart={onRestart} />
      </StudyLayout>
    );
  }

  return (
    <StudyLayout>
      {top}
      <div className="grid min-h-0 flex-1 place-items-center px-1 pb-7">
        <div className="relative h-full max-h-[520px] w-full">
          <ReturnTabs cards={returningCards(session)} />
          <DeckEdges remaining={queue.length} />
          <AnimatePresence initial={false} custom={{ direction: exitTo, undo: enterFrom !== 0 }}>
            <SwipeCard key={turn} word={word} flipped={flipped} answered={answered} enterFrom={enterFrom} onFlip={flip} onSwipe={swipe} />
          </AnimatePresence>
        </div>
      </div>
      {firstVisit && (
        <p className="-mt-2 min-h-6 text-center text-lg leading-6">{firstHint({ flipped, answered, answers: history.length })}</p>
      )}
      <p className="sr-only" aria-live="polite">
        {flipped ? `${word.translation}. ${word.example} ${word.exampleTranslation}` : word.word}
      </p>
      <button type="button" onClick={flip} className="sr-only focus:not-sr-only focus:h-11">
        {flipped ? "Показать слово" : "Показать перевод"}
      </button>
      <div className="flex gap-3">
        {answered ? (
          <button type="button" onClick={() => next(1)} className={`${ACTION} bg-card text-card-ink shadow-card`}>
            Дальше
          </button>
        ) : (
          <>
            <button type="button" onClick={dontKnow} className={`${ACTION} bg-(--unknow-bg) text-(--unknow-ink) shadow-card`}>
              Не знаю
            </button>
            <button type="button" onClick={know} className={`${ACTION} bg-(--know-bg) text-(--know-ink) shadow-card`}>
              Знаю
            </button>
          </>
        )}
      </div>
    </StudyLayout>
  );
}
