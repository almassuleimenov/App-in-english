import Link from "next/link";
import { WORDS_PER_PART, type Topic } from "@/lib/topics";
import { ACTION, StudyLayout } from "./StudyLayout";
import { TopBar } from "./TopBar";

export function PartDone({ topic, part, onRepeat }: { topic: Topic; part: number; onRepeat: () => void }) {
  const backHref = `/topic/${topic.slug}`;
  return (
    <StudyLayout>
      <TopBar backHref={backHref} backLabel="Назад к частям" done={WORDS_PER_PART} total={WORDS_PER_PART} />
      <div className="grid min-h-0 flex-1 place-items-center px-1 pb-7">
        <div className="flex h-full max-h-[520px] w-full flex-col justify-end rounded-card bg-card p-5.5 text-card-ink shadow-card">
          <h1 className="font-display text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.03em] text-balance">
            Все {WORDS_PER_PART} слов выучены
          </h1>
          <p className="mt-3 text-xl leading-snug">
            {topic.title}, часть {part}. Повторите её, чтобы проверить себя: забытые слова снова попадут в изучение.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={onRepeat} className={`${ACTION} bg-spot text-on-spot`}>
          Повторить часть
        </button>
        <Link href={backHref} prefetch={false} className={`${ACTION} grid place-items-center`}>
          К частям
        </Link>
      </div>
    </StudyLayout>
  );
}
