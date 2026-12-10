// Builds a white, transparent-background version of the SJ Studioz logo for dark headers.
// Run with: node scripts/mono-logo.mjs
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.resolve(root, "..", "assets", "logo-sj-studioz.png");
const out = path.join(root, "public", "images", "logo-sj-studioz-white.webp");

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
  // keep only the white parts of the mark; red and black become transparent
  const whiteness = Math.min(r, g, b);
  const alpha = Math.max(0, Math.min(255, (whiteness - 120) * 2.2)) * (a / 255);
  data[i] = data[i + 1] = data[i + 2] = 255;
  data[i + 3] = alpha;
}
await sharp(data, { raw: info })
  .trim()
  .resize({ width: 600, withoutEnlargement: true })
  .webp({ quality: 92, alphaQuality: 100 })
  .toFile(out);
const meta = await sharp(out).metadata();
console.log("wrote", out, meta.width, meta.height);
