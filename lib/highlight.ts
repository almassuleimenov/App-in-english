/** Находит изучаемое слово в примере вместе с его формами: rise sharply → rose sharply. */

const IRREGULAR: Record<string, string> = {
  be: "am is are was were been being",
  have: "has had having",
  do: "does did done doing",
  "one's": "my your his her its our their",
  oneself: "myself yourself himself herself itself ourselves themselves",
  arise: "arose arisen", bear: "bore borne", become: "became", begin: "began begun beginning", bend: "bent",
  bind: "bound", bite: "bit bitten", blow: "blew blown", break: "broke broken", breed: "bred", bring: "brought",
  build: "built", burn: "burnt", buy: "bought", catch: "caught", choose: "chose chosen", come: "came", cut: "cutting",
  deal: "dealt", draw: "drew drawn", drink: "drank drunk", drive: "drove driven", eat: "ate eaten", fall: "fell fallen",
  feed: "fed", feel: "felt", fight: "fought", find: "found", fly: "flew flown flies", foresee: "foresaw foreseen",
  forget: "forgot forgotten", freeze: "froze frozen", get: "got getting", give: "gave given", go: "went gone goes",
  grow: "grew grown", hang: "hung", hide: "hid hidden", hit: "hitting", hold: "held", keep: "kept", know: "knew known",
  lay: "laid", lead: "led", learn: "learnt", leave: "left", lend: "lent", let: "letting", lie: "lay lain lying",
  lose: "lost", make: "made", mean: "meant", meet: "met", overcome: "overcame", overtake: "overtook overtaken",
  pay: "paid", put: "putting", quit: "quitting", read: "read", ride: "rode ridden", rise: "rose risen", run: "ran running",
  say: "said", see: "saw seen", seek: "sought", sell: "sold", send: "sent", set: "setting", sew: "sewn", shake: "shook shaken",
  shrink: "shrank shrunk", shut: "shutting", sink: "sank sunk", sit: "sat sitting", sleep: "slept", speak: "spoke spoken",
  speed: "sped", spend: "spent", spread: "spreading", stand: "stood", stick: "stuck", strike: "struck", swim: "swam swum",
  take: "took taken", teach: "taught", tear: "tore torn", tell: "told", think: "thought", throw: "threw thrown",
  undergo: "underwent undergone undergoes", understand: "understood", undertake: "undertook undertaken", wear: "wore worn",
  weave: "wove woven", win: "won winning", withdraw: "withdrew withdrawn", withstand: "withstood", write: "wrote written",
  child: "children", person: "people", foot: "feet", tooth: "teeth", woman: "women", man: "men", life: "lives", knife: "knives",
  leaf: "leaves", shelf: "shelves", loaf: "loaves", half: "halves", criterion: "criteria", phenomenon: "phenomena",
};

const TOKEN = /[\p{L}\d]+(?:['’-][\p{L}\d]+)*/gu;

function matchesForm(token: string, base: string): boolean {
  if (token === base) return true;
  if (IRREGULAR[base]?.split(" ").includes(token)) return true;
  if (base.length < 3) return false;
  const stems = [base];
  if (base.endsWith("e")) stems.push(base.slice(0, -1));
  if (base.endsWith("y")) stems.push(`${base.slice(0, -1)}i`);
  if (/[^aeiou][aeiou][^aeiouwxy]$/.test(base)) stems.push(base + base.at(-1));
  return stems.some((stem) => ["s", "es", "d", "ed", "ing"].some((ending) => token === stem + ending));
}

export interface ExampleParts {
  before: string;
  match: string;
  after: string;
}

export function splitExample(example: string, word: string): ExampleParts | null {
  const wanted = (word.toLowerCase().match(TOKEN) ?? []).map((t) => t.replaceAll("’", "'"));
  const tokens = [...example.matchAll(TOKEN)].map((m) => ({
    text: m[0].toLowerCase().replaceAll("’", "'"),
    start: m.index,
    end: m.index + m[0].length,
  }));
  for (let i = 0; wanted.length > 0 && i + wanted.length <= tokens.length; i++) {
    const adjacent = wanted.every(
      (base, k) =>
        matchesForm(tokens[i + k].text, base) &&
        (k === 0 || /^\s+$/.test(example.slice(tokens[i + k - 1].end, tokens[i + k].start))),
    );
    if (!adjacent) continue;
    const start = tokens[i].start;
    const end = tokens[i + wanted.length - 1].end;
    return { before: example.slice(0, start), match: example.slice(start, end), after: example.slice(end) };
  }
  return null;
}
