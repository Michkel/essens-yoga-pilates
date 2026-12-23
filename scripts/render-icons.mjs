import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "icons");
mkdirSync(out, { recursive: true });

const html = `<!doctype html>
<meta charset="utf-8">
<style>
  html, body { margin: 0; background: #f4efe6; }
  body { width: 512px; height: 512px; display: grid; place-items: center; }
  img { width: 400px; height: 400px; }
</style>
<body><img src="file://${join(root, "public/brand/mark.svg")}" alt=""></body>`;

const htmlPath = "/tmp/essens-icon-source.html";
spawnSync("python3", ["-c", `from pathlib import Path; Path(${JSON.stringify(htmlPath)}).write_text(${JSON.stringify(html)})`], {
  stdio: "inherit",
});

const shot = join(out, "icon-512.png");
const chrome = spawnSync(
  "google-chrome",
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--user-data-dir=/tmp/essens-icons-${process.pid}`,
    "--virtual-time-budget=2000",
    `--screenshot=${shot}`,
    "--window-size=512,512",
    `file://${htmlPath}`,
  ],
  { stdio: "inherit", timeout: 20000 },
);
if (chrome.status !== 0 && chrome.status !== null) {
  console.error("Chrome exited", chrome.status);
}

const maskHtml = html.replaceAll("440px", "340px");
const maskHtmlPath = "/tmp/essens-mask-source.html";
spawnSync("python3", ["-c", `from pathlib import Path; Path(${JSON.stringify(maskHtmlPath)}).write_text(${JSON.stringify(maskHtml)})`], {
  stdio: "inherit",
});
const maskShot = join(out, "icon-maskable-512.png");
spawnSync(
  "google-chrome",
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--user-data-dir=/tmp/essens-icons-mask-${process.pid}`,
    "--virtual-time-budget=2000",
    `--screenshot=${maskShot}`,
    "--window-size=512,512",
    `file://${maskHtmlPath}`,
  ],
  { stdio: "inherit", timeout: 20000 },
);

const py = `
from PIL import Image
from pathlib import Path
out = Path(${JSON.stringify(out)})
base = Image.open(out / "icon-512.png").convert("RGB")
# Chrome may add a scrollbar or extra pixels. Crop to a square from the top-left content.
side = min(base.size)
base = base.crop((0, 0, side, side)).resize((512, 512), Image.Resampling.LANCZOS)
base.save(out / "icon-512.png")
base.resize((192, 192), Image.Resampling.LANCZOS).save(out / "icon-192.png")
base.resize((180, 180), Image.Resampling.LANCZOS).save(out / "apple-touch-icon.png")
base.resize((32, 32), Image.Resampling.LANCZOS).save(out / "favicon-32.png")
mask = Image.open(out / "icon-maskable-512.png").convert("RGB")
side = min(mask.size)
mask = mask.crop((0, 0, side, side)).resize((512, 512), Image.Resampling.LANCZOS)
mask.save(out / "icon-maskable-512.png")
print("icons", base.size, mask.size)
`;
const result = spawnSync("python3", ["-c", py], { stdio: "inherit" });
if (result.status !== 0) process.exit(result.status ?? 1);
