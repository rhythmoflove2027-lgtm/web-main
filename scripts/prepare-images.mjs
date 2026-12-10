// Converts the raw assets in ../assets into web-optimised images in public/images.
// Run with: node scripts/prepare-images.mjs
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.resolve(root, "..", "assets");
const out = path.join(root, "public", "images");

await mkdir(path.join(out, "artists"), { recursive: true });

const singers = [
  ["bharath-k-rajesh.jpg", "bharath-k-rajesh"],
  ["sridhar-sena.jpg", "sridhar-sena"],
  ["srinidhi.png", "srinidhi"],
  ["priya-jerson.jpg", "priya-jerson"],
  ["ajay-krishna.jpg", "ajay-krishna"],
  ["priyanka-nk-3.jpg", "priyanka-nk"],
];

// Manual crops (in source pixels) where automatic cropping cuts faces or keeps too much empty space.
const crops = {
  "priya-jerson": { left: 0, top: 1500, width: 3700, height: 4625 },
};

for (const [file, name] of singers) {
  let img = sharp(path.join(src, "singers", file)).rotate();
  if (crops[name]) img = img.extract(crops[name]);
  await img
    .resize(1000, 1250, { fit: "cover", position: name === "ajay-krishna" ? "north" : "attention" })
    .webp({ quality: 82 })
    .toFile(path.join(out, "artists", `${name}.webp`));
  console.log("artist", name);
}

const logos = [
  ["logo-rhythm-of-love.png", "logo-rhythm-of-love", 1600],
  ["logo-beyond-box.png", "logo-beyond-box", 500],
  ["logo-sj-studioz.png", "logo-sj-studioz", 700],
];
for (const [file, name, width] of logos) {
  const img = sharp(path.join(src, file));
  const meta = await img.metadata();
  console.log(name, meta.width, meta.height, "alpha:", meta.hasAlpha);
  await img
    .trim()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(out, `${name}.webp`));
}

await sharp(path.join(src, "poster.png"))
  .resize({ width: 1200, withoutEnlargement: true })
  .jpeg({ quality: 85 })
  .toFile(path.join(out, "poster.jpg"));

console.log("done");
