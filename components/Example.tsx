import { splitExample } from "@/lib/highlight";
import type { Word } from "@/lib/types";

/** Пример с выделенным изучаемым словом. */
export function Example({ word }: { word: Word }) {
  const parts = splitExample(word.example, word.word);
  if (!parts) return word.example;
  return (
    <>
      {parts.before}
      <mark className="rounded-[3px] bg-(--mark-bg) box-decoration-clone shadow-[0.08em_0_0_var(--mark-bg),-0.08em_0_0_var(--mark-bg)] text-(--mark-ink)">
        {parts.match}
      </mark>
      {parts.after}
    </>
  );
}
