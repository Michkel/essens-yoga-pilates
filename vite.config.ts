import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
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
      const files = walk(dist)
        .filter((file) => relative(dist, file).split("\\").join("/") !== "sw.js")
        .sort();
      const assets = files.map((file) => `/${relative(dist, file).split("\\").join("/")}`);
      const hash = createHash("sha256");
      for (const file of files) {
        hash.update(relative(dist, file).split("\\").join("/"));
        hash.update("\0");
        hash.update(readFileSync(file));
        hash.update("\0");
      }
      const version = hash.digest("hex").slice(0, 12);
      const source = `const CACHE = "essens-yoga-${version}";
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
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(handle(request));
});

async function handle(request) {
  const cache = await caches.open(CACHE);
  const url = new URL(request.url);
  if (request.mode === "navigate") {
    try {
      const fresh = await fetch(request);
      if (fresh.ok) cache.put("/index.html", fresh.clone());
      return fresh;
    } catch {
      const cached = await cache.match("/index.html");
      return cached || Response.error();
    }
  }
  if (url.pathname.startsWith("/assets/")) {
    const cached = await cache.match(request);
    if (cached) return cached;
    const fresh = await fetch(request);
    if (fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  }
  try {
    const fresh = await fetch(request);
    if (fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch {
    const cached = await cache.match(request);
    return cached || Response.error();
  }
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
