export type WordStatus = "new" | "learning" | "known";
export type Level = "B1" | "B2" | "C1";

export interface Word {
  id: string;
  word: string;
  partOfSpeech: string;
  translation: string;
  transcription: string;
  example: string;
  exampleTranslation: string;
  level: Level;
}

/** Статусы слов по id. Слова со статусом "new" не хранятся. */
export type Progress = Readonly<Record<string, WordStatus>>;
