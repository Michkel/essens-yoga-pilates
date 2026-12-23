import { createHash } from "node:crypto";
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else files.push(path);
  }
  return files;
}

function serviceWorker(): Plugin {
  return {
    name: "essens-service-worker",
    apply: "build",
    closeBundle() {
      const dist = join(root, "dist");
      const assets = walk(dist)
        .map((file) => `/${relative(dist, file).split("\\").join("/")}`)
        .filter((file) => file !== "/sw.js")
        .sort();
      const hash = createHash("sha256").update(assets.join("\n")).digest("hex").slice(0, 10);
      const source = `const CACHE = "essens-yoga-${hash}";
const ASSETS = ${JSON.stringify(assets)};

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  event.respondWith(handle(request));
});

async function handle(request) {
  const cache = await caches.open(CACHE);
  if (request.mode === "navigate") {
    try {
      const fresh = await fetch(request);
      cache.put("/index.html", fresh.clone());
      return fresh;
    } catch {
      const cached = await cache.match("/index.html");
      return cached || Response.error();
    }
  }
  const cached = await cache.match(request);
  if (cached) return cached;
  const fresh = await fetch(request);
  if (new URL(request.url).origin === self.location.origin && fresh.ok) {
    cache.put(request, fresh.clone());
  }
  return fresh;
}
`;
      writeFileSync(join(dist, "sw.js"), source);
    },
  };
}

export default defineConfig({
  plugins: [serviceWorker()],
  build: {
    assetsInlineLimit: 0,
  },
  preview: {
    host: true,
    allowedHosts: true,
    port: 4173,
  },
});
