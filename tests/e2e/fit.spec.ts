import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { PARTS, TOPICS, partOf } from "../../lib/topics.ts";
import type { Word } from "../../lib/types.ts";

// Самый маленький экран из требований и самый узкий из высоких, где текст оборота крупнее.
const SCREENS = [
  { width: 360, height: 600 },
  { width: 360, height: 780 },
];

/** Ни одно слово, перевод или пример не выходит за карточку. */
for (const { slug, viewport } of SCREENS.flatMap((viewport) => TOPICS.map(({ slug }) => ({ slug, viewport })))) {
  test(`все карточки помещаются в ${viewport.width}×${viewport.height}: ${slug}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    test.setTimeout(60_000);
    const words = JSON.parse(readFileSync(`data/words/${slug}.json`, "utf8")) as Word[];
    await page.addInitScript(() => {
      Object.defineProperty(window, "speechSynthesis", {
        value: { getVoices: () => [{ lang: "en-GB", localService: true }], addEventListener() {}, removeEventListener() {}, cancel() {}, speak() {} },
      });
    });
    for (const part of PARTS) {
      await page.goto(`/topic/${slug}/${part}`);
      await expect(page.getByTestId("card")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);

      const { seen, broken } = await page.evaluate(async () => {
        const seen: string[] = [];
        const broken: string[] = [];
        const nextFrame = () => new Promise(requestAnimationFrame);
        while (seen.length < 20) {
          const card = document.querySelector<HTMLElement>('[data-testid="card"]');
          const front = card?.querySelector<HTMLElement>('[data-testid="front"]');
          const back = card?.querySelector<HTMLElement>('[data-testid="back"]');
          const word = front?.querySelector("p")?.textContent;
          if (!front || !back || !word || word === seen.at(-1)) {
            await nextFrame();
            continue;
          }
          seen.push(word);
          for (const [side, face] of Object.entries({ front, back })) {
            const tooWide = [face, ...face.querySelectorAll("p")].some((el) => el.scrollWidth > el.clientWidth + 1);
            if (tooWide) broken.push(`${side}, ширина: ${word}`);
            if (face.scrollHeight > face.clientHeight + 1) broken.push(`${side}, высота: ${word}`);
          }
          [...document.querySelectorAll("button")].find((button) => button.textContent === "Знаю")?.click();
          await nextFrame();
        }
        return { seen, broken };
      });

      expect(seen).toEqual(partOf(words, part).map(({ word }) => word));
      expect(broken).toEqual([]);
    }
  });
}
