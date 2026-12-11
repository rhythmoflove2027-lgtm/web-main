// Builds the LED-wall artwork used in the Blender scene.
import sharp from "sharp";
const W = 2400, H = 1000;
const bg = await sharp("public/images/fx/hero-bg.webp").resize(W, H, { fit: "cover", position: "bottom" }).toBuffer();
const group = await sharp("public/images/cutouts/group-real.webp").resize({ height: Math.round(H * 0.96) }).toBuffer();
const gm = await sharp(group).metadata();
const logo = await sharp("public/images/logo-rhythm-of-love.webp").resize({ width: Math.round(W * 0.44) }).toBuffer();
const lm = await sharp(logo).metadata();
await sharp(bg)
  .composite([
    { input: group, left: Math.round(W * 0.97 - gm.width), top: H - gm.height },
    { input: logo, left: Math.round(W * 0.05), top: Math.round((H - lm.height) / 2) },
  ])
  .png()
  .toFile("scripts/blender/led.png");
console.log("led.png");
