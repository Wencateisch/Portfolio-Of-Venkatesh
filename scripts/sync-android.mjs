import { cpSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dest = path.join(root, "android", "app", "src", "main", "assets", "public");

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });

for (const file of ["index.html", "manifest.webmanifest", "sw.js", "assets"]) {
  cpSync(path.join(root, file), path.join(dest, file), { recursive: true });
}

console.log("Copied the site into", path.relative(root, dest));