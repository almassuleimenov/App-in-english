/** npm run icons: рисует иконки приложения. Стопка карточек с красной закладкой. */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const DIR = join(import.meta.dirname, "..", "public", "icons");
mkdirSync(DIR, { recursive: true });

function icon(scale: number): Buffer {
  const card = (angle: number, dy: number) =>
    `<rect x="-132" y="-168" width="264" height="336" rx="30" fill="#fffee0" stroke="#000" stroke-opacity=".28" stroke-width="5" transform="translate(0 ${dy}) rotate(${angle})"/>`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <rect width="512" height="512" fill="#40a2ea"/>
    <g transform="translate(256 246) scale(${scale})">
      <rect x="96" y="-74" width="82" height="62" rx="10" fill="#cc1236"/>
      ${card(-7, 26)}${card(4, 14)}${card(0, 0)}
      <rect x="-94" y="62" width="150" height="26" rx="13" fill="#000"/>
      <rect x="-94" y="106" width="92" height="26" rx="13" fill="#000"/>
      <circle cx="80" cy="-116" r="28" fill="#e80603"/>
    </g></svg>`);
}

const jobs: [string, number, number][] = [
  ["icon-192.png", 192, 1.08],
  ["icon-512.png", 512, 1.08],
  ["icon-maskable-512.png", 512, 0.86],
  ["apple-touch-icon.png", 180, 1],
];
await Promise.all(jobs.map(([name, size, scale]) => sharp(icon(scale)).resize(size, size).png().toFile(join(DIR, name))));
console.log(`Иконки готовы: ${jobs.length}`);
