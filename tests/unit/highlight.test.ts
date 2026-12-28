import { describe, expect, it } from "vitest";
import { splitExample } from "@/lib/highlight";

const hit = (example: string, word: string) => splitExample(example, word)?.match;

describe("splitExample", () => {
  it.each([
    ["The school has updated its curriculum to include coding.", "curriculum", "curriculum"],
    ["Curriculum changes take years.", "curriculum", "Curriculum"],
    ["Sales rose sharply in May.", "rise sharply", "rose sharply"],
    ["The barn was converted into flats.", "be converted into", "was converted into"],
    ["Several policies were tried.", "policy", "policies"],
    ["The city is planning a tram.", "plan", "planning"],
    ["They are taking their time.", "take one's time", "taking their time"],
    ["It is a cost-effective plan.", "cost-effective", "cost-effective"],
    ["Fewer people are driving now.", "drive", "driving"],
  ])("%s", (example, word, expected) => expect(hit(example, word)).toBe(expected));

  it("не выделяет часть другого слова", () => expect(splitExample("The party ended.", "art")).toBeNull());
  it("собирает пример обратно без потерь", () => {
    const text = "Prices, however, rose sharply in May.";
    const parts = splitExample(text, "rise sharply")!;
    expect(parts.before + parts.match + parts.after).toBe(text);
  });
});
