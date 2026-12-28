import { describe, expect, it } from "vitest";
import {
  MAX_GAP, MIN_GAP, createSession, returningCards, sessionReducer, type Session, type SessionAction,
} from "@/lib/session";
import type { WordStatus } from "@/lib/types";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `t-${String(i + 1).padStart(3, "0")}`);
const start = (n: number, statuses: Record<string, WordStatus> = {}, total = n) => createSession(ids(n), statuses, total);
const run = (s: Session, ...actions: SessionAction[]) => actions.reduce(sessionReducer, s);

describe("ответ «Знаю»", () => {
  it("отмечает слово и сразу открывает следующую карточку", () => {
    const s = run(start(3), { type: "know" });
    expect(s.statuses["t-001"]).toBe("known");
    expect(s.queue).toEqual(["t-002", "t-003"]);
    expect(s.flipped).toBe(false);
  });
  it("работает и с открытой тапом карточки", () => {
    const s = run(start(3), { type: "flip" }, { type: "know" });
    expect(s.queue[0]).toBe("t-002");
    expect(s.firstAnswers["t-001"]).toBe("known");
  });
});

describe("ответ «Не знаю»", () => {
  it("с лицевой стороны переворачивает карточку и оставляет её на месте", () => {
    const s = run(start(20), { type: "dontKnow", gap: 6 });
    expect(s.queue[0]).toBe("t-001");
    expect(s).toMatchObject({ flipped: true, pendingGap: 6 });
    expect(s.statuses["t-001"]).toBe("learning");
  });
  it("«Дальше» открывает следующую карточку и не меняет статус", () => {
    const s = run(start(20), { type: "dontKnow", gap: 6 }, { type: "next", direction: 1 });
    expect(s.queue[0]).toBe("t-002");
    expect(s.queue.indexOf("t-001")).toBe(6);
    expect(s.statuses["t-001"]).toBe("learning");
    expect(s).toMatchObject({ flipped: false, pendingGap: null });
  });
  it("после «Не знаю» ответы не принимаются, пока не нажато «Дальше»", () => {
    const s = run(start(20), { type: "dontKnow", gap: 6 });
    expect(run(s, { type: "know" })).toBe(s);
    expect(run(s, { type: "dontKnow", gap: 5 })).toBe(s);
  });
  it("с открытой карточки сразу ведёт к следующей", () => {
    const s = run(start(20), { type: "flip" }, { type: "dontKnow", gap: 5 });
    expect(s.queue[0]).toBe("t-002");
    expect(s.queue.indexOf("t-001")).toBe(5);
    expect(s.pendingGap).toBeNull();
  });
  it("ставит слово в конец, если карточек осталось меньше", () => {
    const s = run(start(4), { type: "flip" }, { type: "dontKnow", gap: 8 });
    expect(s.queue).toEqual(["t-002", "t-003", "t-004", "t-001"]);
  });
  it("единственная карточка появляется снова как новая", () => {
    const a = start(1);
    const s = run(a, { type: "dontKnow", gap: 5 }, { type: "next", direction: -1 });
    expect(s.queue).toEqual(["t-001"]);
    expect(s.turn).not.toBe(a.turn);
    expect(s.flipped).toBe(false);
  });
});

describe("повтор через 5–10 карточек", () => {
  it("соблюдается при любой последовательности ответов", () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let round = 0; round < 60; round++) {
      let s = start(100);
      let shown = 0;
      const answeredAt = new Map<string, number>();
      while (s.queue.length > MAX_GAP + 1) {
        const id = s.queue[0];
        const before = answeredAt.get(id);
        if (before !== undefined) {
          const between = shown - before - 1;
          expect(between).toBeGreaterThanOrEqual(MIN_GAP);
          expect(between).toBeLessThanOrEqual(MAX_GAP);
        }
        answeredAt.set(id, shown++);
        if (rnd() < 0.55) s = run(s, { type: "know" });
        else s = run(s, { type: "dontKnow", gap: MIN_GAP + Math.floor(rnd() * 6) }, { type: "next", direction: 1 });
      }
    }
  });
});

describe("отмена", () => {
  it("возвращает карточку, прежний статус и место в очереди после «Знаю»", () => {
    const a = start(5, { "t-001": "learning" });
    const s = run(a, { type: "know" }, { type: "undo" });
    expect(s.queue).toEqual(a.queue);
    expect(s.statuses["t-001"]).toBe("learning");
    expect(s.firstAnswers).toEqual({});
  });
  it("отменяет «Не знаю» до и после «Дальше»", () => {
    const a = start(20);
    const pending = run(a, { type: "dontKnow", gap: 7 });
    for (const s of [run(pending, { type: "undo" }), run(pending, { type: "next", direction: 1 }, { type: "undo" })]) {
      expect(s.queue).toEqual(a.queue);
      expect(s.statuses["t-001"]).toBe("new");
      expect(s).toMatchObject({ flipped: false, pendingGap: null });
    }
  });
  it("отменяет несколько ответов подряд и последнюю карточку сессии", () => {
    const a = start(2);
    const end = run(a, { type: "know" }, { type: "know" });
    expect(end.queue).toEqual([]);
    expect(run(end, { type: "undo" }).queue).toEqual(["t-002"]);
    expect(run(end, { type: "undo" }, { type: "undo" }).queue).toEqual(a.queue);
  });
  it("ничего не делает, если отменять нечего", () => {
    const a = start(2);
    expect(run(a, { type: "undo" })).toBe(a);
  });
  it("помнит, в какую сторону ушла карточка", () => {
    expect(run(start(9), { type: "know" }, { type: "undo" }).enterFrom).toBe(1);
    expect(run(start(9), { type: "dontKnow", gap: 5 }, { type: "next", direction: -1 }, { type: "undo" }).enterFrom).toBe(-1);
  });
});

describe("итог и закладки", () => {
  it("считает только первый ответ", () => {
    let s = run(start(2), { type: "dontKnow", gap: 5 }, { type: "next", direction: 1 }, { type: "know" });
    s = run(s, { type: "know" });
    expect(s.queue).toEqual([]);
    expect(s.firstAnswers).toEqual({ "t-001": "unknown", "t-002": "known" });
    expect(s.statuses["t-001"]).toBe("known");
  });
  it("закладка показывает, через сколько карточек вернётся слово", () => {
    const s = run(start(20), { type: "dontKnow", gap: 6 });
    expect(returningCards(s)).toEqual([{ id: "t-001", distance: 7 }]);
    expect(returningCards(run(s, { type: "next", direction: 1 }))).toEqual([{ id: "t-001", distance: 6 }]);
  });
});
