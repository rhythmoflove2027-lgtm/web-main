// Converts the Blender panoramas to web-ready WebP files in public/images/views.
import sharp from "sharp";
import fs from "node:fs";
const src = process.argv[2] ?? "scripts/blender/renders";
const out = "public/images/views";
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".png"))) {
  const dest = `${out}/${f.replace(".png", ".webp")}`;
  await sharp(`${src}/${f}`).webp({ quality: 80, effort: 5 }).toFile(dest);
  console.log(dest, Math.round(fs.statSync(dest).size / 1024) + "KB");
}
