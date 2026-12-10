// Hero group photo: transparent cut-out + thin gold outline, as webp.
import sharp from "sharp";
const PAD = 30;
const src = await sharp("../assets/singers/group.png").ensureAlpha()
  .extend({ top: PAD, bottom: 0, left: PAD, right: PAD, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const { width, height } = await sharp(src).metadata();
const mask = await sharp(src).extractChannel(3).blur(6).threshold(14).toBuffer();
const gold = await sharp({ create: { width, height, channels: 3, background: "#f4c86a" } }).joinChannel(mask).png().toBuffer();
await sharp(gold).composite([{ input: src }]).webp({ quality: 88, alphaQuality: 90 }).toFile("public/images/cutouts/group.webp");
console.log(width, height);
