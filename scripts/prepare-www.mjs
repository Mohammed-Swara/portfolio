import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "www");

const itemsToCopy = [
  "index.html",
  "admin.html",
  "manifest.json",
  "sw.js",
  "css",
  "js",
  "assets"
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const item of itemsToCopy) {
  const src = path.join(root, item);
  const dest = path.join(outDir, item);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
  }
}

console.log("Prepared ./www directory for Capacitor Android APK build.");
