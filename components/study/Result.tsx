"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DeckEdges } from "@/components/DeckEdges";
import type { FirstAnswer } from "@/lib/session";
import type { Word } from "@/lib/types";
import { ACTION } from "./StudyLayout";

const LISTED = 4;

interface ResultProps {
  title: string;
  part: number;
  words: ReadonlyMap<string, Word>;
  backHref: string;
  firstAnswers: Readonly<Record<string, FirstAnswer>>;
  onRepeat: (ids: string[]) => void;
  onRestart: () => void;
}

function Pile({ count, label, className, children }: { count: number; label: string; className: string; children?: ReactNode }) {
  return (
    <div className="relative h-full max-h-72">
      <DeckEdges remaining={count} />
      <div className="relative flex h-full flex-col rounded-card bg-card p-4.5 text-card-ink shadow-card">
        {children}
        <p className="mt-auto flex flex-col">
          <span className="font-display text-[4.5rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">{count}</span>
          <span className={`mt-1 font-display text-xl font-semibold ${className}`}>{label}</span>
        </p>
      </div>
    </div>
  );
}

export function Result({ title, part, words, backHref, firstAnswers, onRepeat, onRestart }: ResultProps) {
  const [confirming, setConfirming] = useState(false);
  const hard = Object.keys(firstAnswers).filter((id) => firstAnswers[id] === "unknown");
  const easy = Object.keys(firstAnswers).length - hard.length;

  return (
    <>
      <div className="mt-3">
        <h1 className="font-display text-[2rem] leading-[1.05] font-semibold tracking-[-0.02em] text-balance">{title}</h1>
        <p className="mt-2 text-lg">Часть {part}. Ответы с&nbsp;первого раза</p>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-2 items-center gap-5 px-1 pb-7">
        <Pile count={easy} label="Знаю" className="text-known dark:text-card-ink" />
        <Pile count={hard.length} label="Не знаю" className="text-unknown dark:text-card-ink">
          {hard.length > 0 && (
            <ul lang="en" aria-label="Трудные слова" className="text-base leading-snug short:hidden">
              {hard.slice(0, LISTED).map((id) => (
                <li key={id} className="truncate">
                  {words.get(id)?.word}
                </li>
              ))}
              {hard.length > LISTED && <li lang="ru">и ещё {hard.length - LISTED}</li>}
            </ul>
          )}
        </Pile>
      </div>
      <div className="flex flex-col gap-3">
        {hard.length > 0 && (
          <button type="button" onClick={() => onRepeat(hard)} className={`${ACTION} bg-spot text-on-spot`}>
            Повторить сложные
          </button>
        )}
        <button
          type="button"
          onClick={() => (confirming ? onRestart() : setConfirming(true))}
          onBlur={() => setConfirming(false)}
          className={`${ACTION} bg-card text-card-ink shadow-card`}
        >
          {confirming ? "Обнулить прогресс части?" : "Начать часть заново"}
        </button>
        <Link href={backHref} prefetch={false} className={`${ACTION} grid place-items-center`}>
          К частям
        </Link>
      </div>
    </>
  );
}
