import { ChevronDown } from "lucide-react";
import { Example } from "@/components/Example";
import type { Word } from "@/lib/types";

/** Выученные слова темы. Нажатие на слово раскрывает перевод и пример. */
export function LearnedWords({ words }: { words: Word[] }) {
  return (
    <section aria-labelledby="learned" className="mt-11">
      <h2 id="learned" className="flex items-baseline justify-between font-display text-[1.625rem] leading-tight font-semibold tracking-[-0.02em]">
        Изученные
        <span className="text-lg tracking-normal tabular-nums">{words.length}</span>
      </h2>
      {words.length === 0 ? (
        <p className="mt-2 text-lg leading-snug">Здесь появятся слова, на которые вы ответите «Знаю».</p>
      ) : (
        <ul className="mt-3.5 divide-y divide-card-ink/15 rounded-card bg-card text-card-ink shadow-card">
          {words.map((word) => (
            <li key={word.id}>
              <details className="group">
                <summary className="flex min-h-13 cursor-pointer touch-manipulation list-none items-center justify-between gap-3 px-4.5 py-2.5 select-none [&::-webkit-details-marker]:hidden">
                  <span lang="en" className="min-w-0 font-display text-xl leading-tight font-semibold wrap-break-word">
                    {word.word}
                  </span>
                  <ChevronDown aria-hidden size={22} strokeWidth={1.75} className="shrink-0 group-open:rotate-180" />
                </summary>
                <div className="px-4.5 pb-4.5">
                  <p className="text-xl leading-snug font-semibold">{word.translation}</p>
                  <p className="text-lg">{word.transcription}</p>
                  <p lang="en" className="mt-3 text-xl leading-snug font-semibold">
                    <Example word={word} />
                  </p>
                  <p className="mt-1 text-lg leading-snug">{word.exampleTranslation}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
