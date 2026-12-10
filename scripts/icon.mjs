import sharp from "sharp";
const S = 512;
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><defs><radialGradient id="g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#4a1260"/><stop offset="1" stop-color="#14081f"/></radialGradient></defs><rect width="${S}" height="${S}" rx="112" fill="url(#g)"/></svg>`);
const logo = await sharp("public/images/logo-rhythm-of-love.webp").trim().resize({ width: 470, height: 400, fit: "inside" }).toBuffer();
const m = await sharp(logo).metadata();
const out = await sharp(bg).composite([{ input: logo, left: Math.round((S - m.width) / 2), top: Math.round((S - m.height) / 2) }]).png().toBuffer();
await sharp(out).toFile("src/app/icon.png");
await sharp(out).resize(180, 180).toFile("src/app/apple-icon.png");
console.log(m.width, m.height);
