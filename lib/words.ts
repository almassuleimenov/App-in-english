import type { TopicSlug } from "./topics";
import type { Word } from "./types";

/** Вызывается только при сборке, из серверных компонентов. */
export async function loadWords(slug: TopicSlug): Promise<Word[]> {
  const file = await import(`@/data/words/${slug}.json`);
  return file.default as Word[];
}
