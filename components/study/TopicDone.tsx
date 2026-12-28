import Link from "next/link";
import { WORDS_PER_TOPIC, type Topic } from "@/lib/topics";
import { ACTION, StudyLayout } from "./StudyLayout";
import { TopBar } from "./TopBar";

export function TopicDone({ topic, onRepeat }: { topic: Topic; onRepeat: () => void }) {
  return (
    <StudyLayout>
      <TopBar backHref={`/#${topic.slug}`} done={WORDS_PER_TOPIC} total={WORDS_PER_TOPIC} />
      <div className="grid min-h-0 flex-1 place-items-center px-1 pb-7">
        <div className="flex h-full max-h-[520px] w-full flex-col justify-end rounded-card bg-card p-5.5 text-card-ink shadow-card">
          <h1 className="font-display text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.03em] text-balance">
            Все {WORDS_PER_TOPIC} слов выучены
          </h1>
          <p className="mt-3 text-xl leading-snug">
            {topic.title}. Повторите тему, чтобы проверить себя: забытые слова снова попадут в изучение.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={onRepeat} className={`${ACTION} bg-spot text-on-spot`}>
          Повторить тему
        </button>
        <Link href={`/#${topic.slug}`} prefetch={false} className={`${ACTION} grid place-items-center`}>
          К темам
        </Link>
      </div>
    </StudyLayout>
  );
}
