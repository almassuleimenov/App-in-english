import { Volume2 } from "lucide-react";
import type { CSSProperties } from "react";
import { splitExample } from "@/lib/highlight";
import { speak, useCanSpeak } from "@/lib/speech";
import type { Word } from "@/lib/types";

const FACE = "absolute inset-0 flex flex-col rounded-card bg-card p-5.5 text-card-ink shadow-card backface-hidden";

/** Длина самой длинной неделимой части в условных буквах: m и w шире остальных. */
function longestPart(text: string): number {
  return Math.max(5, ...text.split(/[\s-]+/).map((part) => part.length + (part.match(/[mw]/gi)?.length ?? 0) * 0.6));
}

export function FrontFace({ word, hidden }: { word: Word; hidden: boolean }) {
  const canSpeak = useCanSpeak();
  return (
    <div className={FACE} inert={hidden} data-testid="front">
      {canSpeak && (
        <button
          type="button"
          aria-label={`Послушать: ${word.word}`}
          onClick={(event) => {
            event.stopPropagation();
            speak(word.word);
          }}
          className="pressable grid size-14 place-items-center self-end rounded-full border-2 border-current"
        >
          <Volume2 aria-hidden size={26} strokeWidth={1.75} />
        </button>
      )}
      <div className="@container mt-auto">
        <p
          lang="en"
          className="word-size font-display leading-none font-semibold tracking-[-0.04em]"
          style={{ "--longest": longestPart(word.word) } as CSSProperties}
        >
          {word.word}
        </p>
      </div>
    </div>
  );
}

export function BackFace({ word, hidden }: { word: Word; hidden: boolean }) {
  const parts = splitExample(word.example, word.word);
  return (
    <div className={`${FACE} rotate-y-180 overflow-y-auto overscroll-contain`} inert={hidden} data-testid="back">
      <div className="@container">
        <p
          className="translation-size font-display leading-[1.08] font-semibold tracking-[-0.02em] text-balance"
          style={{ "--longest": longestPart(word.translation) } as CSSProperties}
        >
          {word.translation}
        </p>
      </div>
      <p className="mt-2 text-xl short:mt-1 short:text-lg">{word.transcription}</p>
      <p lang="en" className="mt-auto pt-5 text-[1.375rem] leading-[1.28] font-semibold short:pt-3 short:text-xl short:leading-[1.25] tall:text-[1.75rem] tall:leading-[1.2]">
        {parts ? (
          <>
            {parts.before}
            <mark className="rounded-[3px] bg-(--mark-bg) box-decoration-clone shadow-[0.08em_0_0_var(--mark-bg),-0.08em_0_0_var(--mark-bg)] text-(--mark-ink)">{parts.match}</mark>
            {parts.after}
          </>
        ) : (
          word.example
        )}
      </p>
      <p className="mt-2.5 text-lg leading-[1.35] short:mt-1.5 short:text-base short:leading-[1.3] tall:text-xl">{word.exampleTranslation}</p>
    </div>
  );
}
