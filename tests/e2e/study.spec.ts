import { expect, test, type Page } from "@playwright/test";
import words from "../../data/words/education.json" with { type: "json" };

const KEY = "ielts-cards:progress:v1";
const card = (page: Page) => page.getByTestId("card");
const wordOf = (page: Page) => card(page).getByTestId("front").locator("p");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const saved = (page: Page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "{}"), KEY);
const angle = (page: Page) => card(page).getByTestId("back").evaluate((el) => new DOMMatrix(getComputedStyle(el.parentElement!).transform).m11);

async function open(page: Page, progress: Record<string, string> = {}) {
  await page.addInitScript(([key, value]) => localStorage.getItem(key) ?? localStorage.setItem(key, value), [KEY, JSON.stringify(progress)]);
  await page.goto("/topic/education/1");
  await expect(card(page)).toBeVisible();
}

async function drag(page: Page, dx: number, release = true) {
  const box = (await card(page).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 8 });
  await page.waitForTimeout(80);
  if (release) await page.mouse.up();
}

const knownExcept = (ids: string[]) => Object.fromEntries(words.filter((w) => !ids.includes(w.id)).map((w) => [w.id, "known"]));

test("тап переворачивает карточку и возвращает её", async ({ page }) => {
  await open(page);
  await card(page).click();
  await expect.poll(() => angle(page)).toBeCloseTo(-1);
  const texts = await card(page).getByTestId("back").locator("p").allTextContents();
  expect(texts).toEqual([words[0].translation, words[0].transcription, words[0].example, words[0].exampleTranslation]);
  await expect(card(page).locator("mark")).toHaveText("curriculum");
  await card(page).click();
  await expect.poll(() => angle(page)).toBeCloseTo(1);
  expect(await saved(page)).toEqual({});
});

test("свайп вправо: «Знаю», сразу следующая карточка", async ({ page }) => {
  await open(page);
  await drag(page, 190);
  await expect(wordOf(page)).toHaveText(words[1].word);
  await expect.poll(() => saved(page)).toEqual({ "education-001": "known" });
  await expect(page.getByText("1 / 20")).toBeVisible();
});

test("свайп влево с лица: карточка остаётся и переворачивается, «Дальше» не меняет статус", async ({ page }) => {
  await open(page);
  await drag(page, -190);
  await expect(wordOf(page)).toHaveText(words[0].word);
  await expect.poll(() => angle(page)).toBeCloseTo(-1);
  await expect(button(page, "Знаю")).toHaveCount(0);
  await expect.poll(async () => Math.round((await card(page).boundingBox())!.x)).toBeGreaterThan(0);
  await drag(page, 190);
  await expect(wordOf(page)).toHaveText(words[1].word);
  expect(await saved(page)).toEqual({ "education-001": "learning" });
});

test("свайп влево с открытой тапом карточки сразу ведёт к следующей", async ({ page }) => {
  await open(page);
  await card(page).click();
  await expect.poll(() => angle(page)).toBeCloseTo(-1);
  await drag(page, -190);
  await expect(wordOf(page)).toHaveText(words[1].word);
  await expect.poll(() => angle(page)).toBeCloseTo(1);
  expect(await saved(page)).toEqual({ "education-001": "learning" });
});

test("недотянутая карточка возвращается, подсказка видна во время движения", async ({ page }) => {
  await open(page);
  const before = (await card(page).boundingBox())!.x;
  await drag(page, 60, false);
  await expect(card(page).getByText("Знаю", { exact: true })).not.toHaveCSS("opacity", "0");
  expect(await card(page).evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  await page.mouse.up();
  await expect.poll(async () => Math.round((await card(page).boundingBox())!.x)).toBe(Math.round(before));
  await expect(wordOf(page)).toHaveText(words[0].word);
  await expect.poll(() => angle(page)).toBeCloseTo(1);
  expect(await saved(page)).toEqual({});
});

test("кнопки работают как свайпы, слово возвращается через 5–10 карточек", async ({ page }) => {
  await open(page);
  await button(page, "Не знаю").click();
  await expect(page.getByTestId("tabs").locator("span")).toHaveCount(1);
  await button(page, "Дальше").click();
  let between = 0;
  for (; between < 12; between++) {
    await expect(wordOf(page)).not.toHaveText(between === 0 ? words[0].word : "");
    if ((await wordOf(page).textContent()) === words[0].word) break;
    const current = (await wordOf(page).textContent())!;
    await button(page, "Знаю").click();
    await expect(wordOf(page)).not.toHaveText(current);
  }
  expect(between).toBeGreaterThanOrEqual(5);
  expect(between).toBeLessThanOrEqual(10);
});

test("«Отменить» возвращает карточку и прежний статус", async ({ page }) => {
  await open(page, { "education-001": "learning" });
  await expect(button(page, "Отменить последний ответ")).toBeDisabled();
  await button(page, "Знаю").click();
  await expect(wordOf(page)).toHaveText(words[1].word);
  await button(page, "Отменить последний ответ").click();
  await expect(wordOf(page)).toHaveText(words[0].word);
  await expect.poll(() => saved(page)).toEqual({ "education-001": "learning" });
});

test("прогресс сохраняется: выученное больше не показывается, счёт виден на главной", async ({ page }) => {
  await open(page);
  await button(page, "Знаю").click();
  await expect(wordOf(page)).toHaveText(words[1].word);
  await page.reload();
  await expect(wordOf(page)).toHaveText(words[1].word);
  await page.getByRole("link", { name: "Назад к частям" }).click();
  await expect(page.getByRole("link", { name: /Часть 1/ })).toContainText("1 / 20");
  await page.getByRole("link", { name: "Назад к темам" }).click();
  await expect(page.getByRole("link", { name: /Образование/ })).toContainText("1 / 100");
});

test("итог: счёт с первого раза, повтор сложных, часть заново", async ({ page }) => {
  await open(page, knownExcept(["education-001", "education-002"]));
  await button(page, "Не знаю").click();
  await button(page, "Дальше").click();
  await expect(wordOf(page)).toHaveText(words[1].word);
  await button(page, "Знаю").click();
  await expect(wordOf(page)).toHaveText(words[0].word);
  await button(page, "Знаю").click();
  await expect(page.getByRole("heading", { name: "Образование" })).toBeVisible();
  await expect(page.getByText("Часть 1. Ответы с первого раза")).toBeVisible();
  await expect(page.getByRole("list", { name: "Трудные слова" }).getByRole("listitem")).toHaveText([words[0].word]);
  await expect(page.getByText("1Знаю", { exact: true })).toBeVisible();
  await expect(page.getByText("1Не знаю", { exact: true })).toBeVisible();
  await button(page, "Повторить сложные").click();
  await expect(wordOf(page)).toHaveText(words[0].word);
  await button(page, "Знаю").click();
  await button(page, "Начать часть заново").click();
  await button(page, "Обнулить прогресс части?").click();
  await expect(page.getByText("0 / 20")).toBeVisible();
  await expect.poll(async () => Object.keys(await saved(page))).toEqual(words.slice(20).map(({ id }) => id));
});

test("если выучены все 20 слов, предлагается повторить часть", async ({ page }) => {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify(knownExcept([]))]);
  await page.goto("/topic/education/1");
  await expect(page.getByRole("heading", { name: "Все 20 слов выучены" })).toBeVisible();
  await button(page, "Повторить часть").click();
  await expect(wordOf(page)).toHaveText(words[0].word);
});

for (const voices of [["en-GB"], ["en-US"]]) {
  test(`озвучка при голосе ${voices}`, async ({ page }) => {
    await page.addInitScript((langs) => {
      const spoken: string[] = [];
      Object.assign(window, { spoken });
      Object.defineProperty(window, "SpeechSynthesisUtterance", { value: class { constructor(public text: string) {} } });
      Object.defineProperty(window, "speechSynthesis", {
        value: { getVoices: () => langs.map((lang) => ({ lang, localService: true })), addEventListener() {}, removeEventListener() {}, cancel() {}, speak: (u: { text: string; lang: string }) => spoken.push(`${u.lang}:${u.text}`) },
      });
    }, voices);
    await open(page);
    const speaker = page.getByRole("button", { name: /Послушать/ });
    if (voices[0] !== "en-GB") return expect(speaker).toHaveCount(0);
    await speaker.click();
    expect(await page.evaluate(() => (window as unknown as { spoken: string[] }).spoken)).toEqual(["en-GB:curriculum"]);
    expect(await angle(page)).toBeCloseTo(1);
  });
}

test("экран карточки не прокручивается и помещается в 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await open(page);
  await card(page).click();
  const size = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  expect(size).toEqual({ w: 360, h: 640 });
  for (const name of ["Не знаю", "Знаю"]) expect((await button(page, name).boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test.describe("офлайн", () => {
  test.use({ serviceWorkers: "allow" });
  test("после первого открытия приложение работает без интернета", async ({ page, context }) => {
    await page.goto("/");
    await page.evaluate(async () => {
      const { active, installing, waiting } = await navigator.serviceWorker.ready;
      await new Promise<void>((done) => {
        const worker = active ?? waiting ?? installing;
        if (worker?.state === "activated") return done();
        worker?.addEventListener("statechange", () => worker.state === "activated" && done());
      });
    });
    await context.setOffline(true);
    await page.reload();
    await page.getByRole("link", { name: /Графики и процессы/ }).click();
    await expect(page).toHaveURL(/topic\/charts/);
    await page.goto("/topic/education/5");
    await expect(card(page)).toBeVisible();
  });
});

test("«Назад» возвращает к плитке темы, а не в начало списка", async ({ page }) => {
  await page.goto("/topic/charts");
  await page.getByRole("link", { name: "Назад к темам" }).click();
  await expect(page.getByRole("link", { name: /Графики/ })).toBeInViewport();
});

test("подсказка про перевод видна только в самом начале", async ({ page }) => {
  await open(page);
  const hint = page.getByText("Перевод: нажмите на карточку");
  await expect(hint).toBeVisible();
  await card(page).click();
  await expect(hint).toBeHidden();
  await button(page, "Знаю").click();
  await expect(wordOf(page)).toHaveText(words[1].word);
  await expect(hint).toBeHidden();
  await page.reload();
  await expect(card(page)).toBeVisible();
  await expect(hint).toHaveCount(0);
});

test("первый свайп срабатывает сразу, даже если код грузится медленно", async ({ page }) => {
  await page.route("**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    await route.continue();
  });
  await open(page);
  await drag(page, 190);
  await expect(wordOf(page)).toHaveText(words[1].word);
});

test("названия тем помещаются в плитки на 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const tiles = await page.getByRole("list", { name: "Темы" }).getByRole("link").evaluateAll((links) =>
    links.map((link) => ({ width: Math.round(link.getBoundingClientRect().width), wide: [...link.querySelectorAll("span")].some((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== "inline") })),
  );
  expect(new Set(tiles.map(({ width }) => width)).size).toBe(1);
  expect(tiles.filter(({ wide }) => wide)).toEqual([]);
});

test("тема разделена на пять частей по 20 слов", async ({ page }) => {
  await page.goto("/topic/education");
  await expect(page.getByRole("list", { name: "Части темы" }).getByRole("link")).toHaveCount(5);
  await expect(page.getByText("Здесь появятся слова")).toBeVisible();
  await page.getByRole("link", { name: /Часть 2/ }).click();
  await expect(wordOf(page)).toHaveText(words[20].word);
  await button(page, "Знаю").click();
  await expect(wordOf(page)).toHaveText(words[21].word);
  await page.goBack();
  await expect(page.getByRole("link", { name: /Часть 1/ })).toContainText("0 / 20");
  await expect(page.getByRole("link", { name: /Часть 2/ })).toContainText("1 / 20");
});

test("изученные: только выученные слова, нажатие раскрывает перевод и пример", async ({ page }) => {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify({ [words[0].id]: "known", [words[1].id]: "learning", [words[45].id]: "known" })]);
  await page.goto("/topic/education");
  const rows = page.getByRole("region", { name: "Изученные" }).getByRole("listitem");
  await expect(rows.locator("summary")).toHaveText([words[0].word, words[45].word]);
  const row = rows.last();
  await expect(row.getByText(words[45].translation, { exact: true })).toBeHidden();
  await row.locator("summary").click();
  await expect(row.getByText(words[45].translation, { exact: true })).toBeVisible();
  await expect(row.locator("p")).toHaveText([words[45].translation, words[45].transcription, words[45].example, words[45].exampleTranslation]);
  await row.locator("summary").click();
  await expect(row.getByText(words[45].translation, { exact: true })).toBeHidden();
});

test("экран темы помещается по ширине 360 px со всеми раскрытыми словами", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify(knownExcept([]))]);
  await page.goto("/topic/education");
  await expect(page.locator("summary")).toHaveCount(100);
  await page.locator("details").evaluateAll((items) => items.forEach((item) => item.setAttribute("open", "")));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
