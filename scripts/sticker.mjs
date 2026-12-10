// Builds the hero "sticker" cut-outs: singer + solid gold outline, transparent background.
import sharp from "sharp";
const SLUGS = ["ajay-krishna", "priya-jerson", "priyanka-nk", "bharath-k-rajesh", "sridhar-sena", "srinidhi"];
const PAD = 40;
for (const slug of SLUGS) {
  const src = await sharp(`public/images/cutouts/${slug}.png`).resize({ height: 1000 }).ensureAlpha().toBuffer();
  const padded = await sharp(src).extend({ top: PAD, bottom: 0, left: PAD, right: PAD, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const { width, height } = await sharp(padded).metadata();
  const mask = await sharp(padded).extractChannel(3).blur(7).threshold(12).toBuffer();
  const gold = await sharp({ create: { width, height, channels: 3, background: "#f4c86a" } }).joinChannel(mask).png().toBuffer();
  await sharp(gold).composite([{ input: padded }]).webp({ quality: 86, alphaQuality: 90 }).toFile(`public/images/cutouts/${slug}.webp`);
  console.log(slug, width, height);
}
