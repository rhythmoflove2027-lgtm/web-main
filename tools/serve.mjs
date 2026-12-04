// Tiny static server: node serve.mjs <root> <port>
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, normalize, extname } from "node:path";
import { networkInterfaces } from "node:os";

const root = process.argv[2], port = +(process.argv[3] || 8080);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".md": "text/plain; charset=utf-8" };
createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(root, p));
  if (!file.startsWith(normalize(root))) { res.writeHead(403).end(); return; }
  try { const data = await readFile(file); res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream", "Cache-Control": "no-store" }).end(data); }
  catch { res.writeHead(404).end("Not found"); }
}).listen(port, "0.0.0.0", () => {
  console.log(`http://localhost:${port}/`);
  for (const list of Object.values(networkInterfaces())) for (const n of list) if (n.family === "IPv4" && !n.internal) console.log(`http://${n.address}:${port}/`);
});
