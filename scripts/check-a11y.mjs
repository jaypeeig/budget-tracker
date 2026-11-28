import { spawn } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { createServer } from "node:net";
import { join, relative, sep } from "node:path";
import { parseArgs } from "node:util";

// WCAG 2.2 AA check with axe-core. Starts `next start` on a free port (run `pnpm build` first),
// scans every static route in src/app at desktop and mobile sizes, in light and dark mode.
// Usage: node scripts/check-a11y.mjs [--base http://localhost:3000]   (--base skips starting a server)
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VIEWPORTS = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
};
const SCHEMES = ["light", "dark"];

const { values } = parseArgs({ options: { base: { type: "string" } } });

function* pages(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* pages(path);
    else if (/^page\.(t|j)sx?$/.test(name)) yield path;
  }
}

function routes() {
  const found = [...pages("src/app")]
    .map((file) => relative("src/app", file).split(sep).slice(0, -1))
    .filter((segments) => !segments.some((s) => s.startsWith("[") || s.startsWith("@")))
    .map((segments) => `/${segments.filter((s) => !/^\(.*\)$/.test(s)).join("/")}`);
  return [...new Set(found)].sort();
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
    server.on("error", reject);
  });
}

async function waitFor(url, server) {
  for (let i = 0; i < 60; i++) {
    if (server?.exitCode !== null && server?.exitCode !== undefined) {
      throw new Error(`next start exited with code ${server.exitCode}`);
    }
    try {
      if ((await fetch(url)).status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${url} did not become ready`);
}

let server;
let base = values.base;
if (!base) {
  const port = await freePort();
  base = `http://localhost:${port}`;
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(port)],
    {
      stdio: "ignore",
    },
  );
}

// A path that exists nowhere, to scan the not-found page too. It must answer 404.
const NOT_FOUND_ROUTE = "/this-page-does-not-exist";
const paths = [...routes(), NOT_FOUND_ROUTE];
const failures = [];
let scans = 0;
const browser = await chromium.launch();

try {
  await waitFor(base, server);
  for (const colorScheme of SCHEMES) {
    for (const [size, viewport] of Object.entries(VIEWPORTS)) {
      const context = await browser.newContext({ viewport, colorScheme });
      for (const route of paths) {
        const page = await context.newPage();
        const response = await page.goto(new URL(route, base).href, { waitUntil: "networkidle" });
        const expected = route === NOT_FOUND_ROUTE ? 404 : 200;
        if (response?.status() !== expected) {
          throw new Error(`${route} responded ${response?.status()}, expected ${expected}`);
        }
        const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        scans++;
        for (const v of violations) failures.push({ route, size, colorScheme, ...v });
        await page.close();
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  server?.kill();
}

if (failures.length) {
  console.error(`WCAG 2.2 AA check failed: ${failures.length} violation(s) in ${scans} scans\n`);
  for (const f of failures) {
    console.error(`  [${f.impact}] ${f.id} on ${f.route} (${f.size}, ${f.colorScheme}): ${f.help}`);
    for (const node of f.nodes.slice(0, 3)) console.error(`      ${node.target.join(" ")}`);
    console.error(`      ${f.helpUrl}`);
  }
  process.exit(1);
}
console.log(
  `WCAG 2.2 AA check passed: ${paths.join(", ")} (${scans} scans: desktop+mobile, light+dark)`,
);
