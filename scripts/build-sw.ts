/** После next build собирает out/sw.js со списком всех файлов приложения. */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";

const OUT = join(import.meta.dirname, "..", "out");
/** Файлы __next* нужны только для предзагрузки ссылок, а она выключена. */
const SKIP = /^(?:sw\.js|404\.html|_not-found.*|(?:.*\/)?__next.*)$|\.map$/;

/** Страницы кэшируются по чистому адресу: /topic/food вместо /topic/food.html. */
function toUrl(file: string): string {
  if (file === "index.html") return "/";
  return new URL(`/${file.replace(/\.html$/, "")}`, "http://localhost").pathname;
}

const files = readdirSync(OUT, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name).slice(OUT.length + 1).split(sep).join("/"))
  .filter((file) => !SKIP.test(file))
  .sort();

const hash = createHash("sha256");
let bytes = 0;
for (const file of files) {
  const content = readFileSync(join(OUT, file));
  bytes += content.length;
  hash.update(file).update(content);
}

const template = readFileSync(join(import.meta.dirname, "sw-template.js"), "utf8");
writeFileSync(
  join(OUT, "sw.js"),
  template.replace("__VERSION__", hash.digest("hex").slice(0, 12)).replace("__FILES__", JSON.stringify(files.map(toUrl))),
);
console.log(`Service worker: ${files.length} файлов, ${(bytes / 1024 / 1024).toFixed(1)} МБ для работы без интернета.`);
