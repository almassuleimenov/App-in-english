/** npm run check:words. Аргументы: slug тем, если нужно проверить не все. */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { splitExample } from "../lib/highlight.ts";
import { TOPICS, WORDS_PER_TOPIC } from "../lib/topics.ts";
import type { Word } from "../lib/types.ts";

const DIR = join(import.meta.dirname, "..", "data", "words");
const FIELDS = ["id", "word", "partOfSpeech", "translation", "transcription", "example", "exampleTranslation", "level"] as const;
const PARTS = ["noun", "verb", "adjective", "adverb", "preposition", "conjunction", "phrase", "phrasal verb"];
const LEVELS = ["B1", "B2", "C1"];
const IPA = /^\/[iɪeæɑɒɔʊuʌɜəaː ptkbdɡfvθðszʃʒhmnŋlrjwˈˌ,]+\/$/;
const AMERICAN = /\b(?:\w*(?:[^aeiou]olor|avor|abor(?!at)|ehavior|eighbor)\w*|center(?:s|ed)?|theater|traveler|traveling|jewelry|gray|aging|program(?!m)|\w{3,}(?:iz(?:e[sd]?|ing|ation)|yz(?:e[sd]?|ing)))\b/i;
const AMERICAN_OK = /\b(?:siz|priz|seiz|citiz|horiz|computer program)/i;
const PLACEHOLDER = /lorem|todo|tbd|xxx|заглушк|\.\.\./i;

const only = process.argv.slice(2);
const topics = TOPICS.filter((topic) => only.length === 0 || only.includes(topic.slug));
const errors: string[] = [];
const seenWords = new Map<string, string>();
const seenExamples = new Map<string, string>();
let count = 0;

const normalise = (text: string) => text.toLowerCase().replace(/^(?:to|a|an|the) /, "").replaceAll("-", " ").trim();
const countWords = (text: string) => text.split(/\s+/).filter((part) => /[\p{L}\d]/u.test(part)).length;

for (const topic of topics) {
  let words: Word[];
  try {
    words = JSON.parse(readFileSync(join(DIR, `${topic.slug}.json`), "utf8")) as Word[];
  } catch (error) {
    errors.push(`${topic.slug}: файл не читается (${(error as Error).message})`);
    continue;
  }
  if (words.length !== WORDS_PER_TOPIC) errors.push(`${topic.slug}: слов ${words.length}, нужно ${WORDS_PER_TOPIC}`);
  count += words.length;

  words.forEach((item, index) => {
    const at = `${topic.slug} #${index + 1} «${item.word}»`;
    const fail = (message: string) => errors.push(`${at}: ${message}`);

    for (const field of FIELDS) {
      if (typeof item[field] !== "string" || item[field].trim() === "") fail(`пустое поле ${field}`);
      else if (item[field] !== item[field].trim()) fail(`лишние пробелы в ${field}`);
    }
    for (const key of Object.keys(item)) if (!FIELDS.includes(key as (typeof FIELDS)[number])) fail(`лишнее поле ${key}`);
    if (FIELDS.some((field) => !item[field])) return;

    const expectedId = `${topic.slug}-${String(index + 1).padStart(3, "0")}`;
    if (item.id !== expectedId) fail(`id ${item.id}, нужен ${expectedId}`);
    if (!PARTS.includes(item.partOfSpeech)) fail(`неизвестная часть речи ${item.partOfSpeech}`);
    if (!LEVELS.includes(item.level)) fail(`неизвестный уровень ${item.level}`);
    if (!IPA.test(item.transcription)) fail(`транскрипция ${item.transcription}`);
    if (/[а-яё]/i.test(item.word + item.example + item.transcription)) fail("кириллица в английском тексте");
    if (/[a-z]/i.test(item.translation)) fail("латиница в переводе");
    if (!/[а-яё]/i.test(item.translation) || !/[а-яё]/i.test(item.exampleTranslation)) fail("перевод не на русском");
    if (!/^[A-Z£\d].*[.!?]$/.test(item.example)) fail("пример без заглавной буквы или точки");
    if (!/^[А-ЯЁ\d«].*[.!?]$/.test(item.exampleTranslation)) fail("перевод примера без заглавной буквы или точки");
    const length = countWords(item.example);
    if (length < 8 || length > 15) fail(`в примере ${length} слов, нужно 8–15`);
    if (!splitExample(item.example, item.word)) fail(`слово не найдено в примере: ${item.example}`);
    for (const text of [item.word, item.example]) {
      const american = text.match(AMERICAN)?.[0];
      if (american && !AMERICAN_OK.test(american)) fail(`американское написание: ${american}`);
    }
    if (PLACEHOLDER.test(Object.values(item).join(" "))) fail("похоже на заглушку");

    const key = normalise(item.word);
    if (seenWords.has(key)) fail(`повтор, уже есть в ${seenWords.get(key)}`);
    else seenWords.set(key, item.id);
    if (seenExamples.has(item.example)) fail(`пример повторяет ${seenExamples.get(item.example)}`);
    else seenExamples.set(item.example, item.id);
  });
}

if (only.length === 0) {
  const known = new Set<string>(TOPICS.map((topic) => `${topic.slug}.json`));
  for (const file of readdirSync(DIR)) if (!known.has(file)) errors.push(`${file}: нет такой темы`);
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  console.error(`\nОшибок: ${errors.length}`);
  process.exit(1);
}
console.log(`Проверка пройдена: тем ${topics.length}, слов ${count}, повторов нет.`);
