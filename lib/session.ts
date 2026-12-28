import type { WordStatus } from "./types";

/** Слово с ответом «Не знаю» возвращается через столько других карточек. */
export const MIN_GAP = 5;
export const MAX_GAP = 10;

export type Direction = 1 | -1;
export type FirstAnswer = "known" | "unknown";

interface Snapshot {
  queue: readonly string[];
  statuses: Readonly<Record<string, WordStatus>>;
  firstAnswers: Readonly<Record<string, FirstAnswer>>;
  shown: number;
  dueBy: Readonly<Record<string, number>>;
  /** Куда ушла карточка: оттуда же она вернётся при отмене. */
  direction: Direction;
}

export interface Session {
  /** Первая карточка очереди лежит сверху. */
  queue: readonly string[];
  /** Знаменатель полосы прогресса. */
  total: number;
  statuses: Readonly<Record<string, WordStatus>>;
  firstAnswers: Readonly<Record<string, FirstAnswer>>;
  flipped: boolean;
  /** Не null, когда ответ «Не знаю» дан и ждём «Дальше». */
  pendingGap: number | null;
  /** Меняется с каждой новой карточкой: ключ для анимации. */
  turn: number;
  /** Сколько карточек уже ушло со стола. */
  shown: number;
  /** Крайний срок возврата слова, в единицах shown. */
  dueBy: Readonly<Record<string, number>>;
  exitTo: Direction;
  /** 0: карточка открылась из стопки, иначе вернулась при отмене. */
  enterFrom: Direction | 0;
  history: readonly Snapshot[];
}

export type SessionAction =
  | { type: "flip" }
  | { type: "know" }
  | { type: "dontKnow"; gap: number }
  | { type: "next"; direction: Direction }
  | { type: "undo" };

export function createSession(
  queue: readonly string[],
  statuses: Readonly<Record<string, WordStatus>>,
  total: number,
): Session {
  return {
    queue,
    total,
    statuses: Object.fromEntries(queue.map((id) => [id, statuses[id] ?? "new"])),
    firstAnswers: {},
    flipped: false,
    pendingGap: null,
    turn: 0,
    shown: 0,
    dueBy: {},
    exitTo: 1,
    enterFrom: 0,
    history: [],
  };
}

export function randomGap(): number {
  return MIN_GAP + Math.floor(Math.random() * (MAX_GAP - MIN_GAP + 1));
}

/**
 * Место в оставшейся очереди. Вставка сдвигает всё, что лежит ниже, поэтому берём
 * ближайшее место не раньше gap, при котором другие слова не опоздают с возвратом.
 */
function insertPosition(rest: readonly string[], gap: number, shown: number, dueBy: Session["dueBy"]): number {
  let position = gap;
  rest.forEach((id, index) => {
    const due = dueBy[id];
    if (due !== undefined && index >= gap && shown + index >= due) position = Math.max(position, index + 1);
  });
  return Math.min(position, rest.length);
}

/** Убирает верхнюю карточку. gap: через сколько карточек вернуть её, null: не возвращать. */
function advance(state: Session, gap: number | null, direction: Direction): Session {
  const [id, ...rest] = state.queue;
  const shown = state.shown + 1;
  const dueBy = { ...state.dueBy };
  delete dueBy[id];
  let queue: readonly string[] = rest;
  if (gap !== null) {
    const position = insertPosition(rest, gap, shown, dueBy);
    queue = [...rest.slice(0, position), id, ...rest.slice(position)];
    dueBy[id] = shown + MAX_GAP;
  }
  const last = state.history.length - 1;
  return {
    ...state,
    queue,
    shown,
    dueBy,
    flipped: false,
    pendingGap: null,
    turn: state.turn + 1,
    exitTo: direction,
    enterFrom: 0,
    history: state.history.map((item, i) => (i === last ? { ...item, direction } : item)),
  };
}

function record(state: Session, answer: FirstAnswer): Session {
  const id = state.queue[0];
  const { queue, statuses, firstAnswers, shown, dueBy } = state;
  return {
    ...state,
    statuses: { ...statuses, [id]: answer === "known" ? "known" : "learning" },
    firstAnswers: id in firstAnswers ? firstAnswers : { ...firstAnswers, [id]: answer },
    history: [...state.history, { queue, statuses, firstAnswers, shown, dueBy, direction: answer === "known" ? 1 : -1 }],
  };
}

function undo(state: Session): Session {
  const previous = state.history.at(-1);
  if (!previous) return state;
  const { direction, ...restored } = previous;
  const sameCard = state.pendingGap !== null;
  return {
    ...state,
    ...restored,
    flipped: false,
    pendingGap: null,
    turn: sameCard ? state.turn : state.turn + 1,
    enterFrom: sameCard ? 0 : direction,
    history: state.history.slice(0, -1),
  };
}

export function sessionReducer(state: Session, action: SessionAction): Session {
  if (action.type === "undo") return undo(state);
  if (state.queue.length === 0) return state;

  const waitingForNext = state.pendingGap !== null;
  switch (action.type) {
    case "flip":
      return { ...state, flipped: !state.flipped };
    case "know":
      return waitingForNext ? state : advance(record(state, "known"), null, 1);
    case "dontKnow": {
      if (waitingForNext) return state;
      const answered = record(state, "unknown");
      // Перевод уже видели: показывать его ещё раз незачем.
      if (state.flipped) return advance(answered, action.gap, -1);
      return { ...answered, flipped: true, pendingGap: action.gap };
    }
    case "next":
      return waitingForNext ? advance(state, state.pendingGap, action.direction) : state;
  }
}

/** Слова этой сессии, которые ещё вернутся, и число карточек до каждого. */
export function returningCards(state: Session): { id: string; distance: number }[] {
  const waiting = state.queue.flatMap((id, index) => (index > 0 && id in state.dueBy ? [{ id, distance: index }] : []));
  if (state.pendingGap === null) return waiting;
  return [...waiting, { id: state.queue[0], distance: Math.min(state.pendingGap + 1, Math.max(state.queue.length, 1)) }];
}
