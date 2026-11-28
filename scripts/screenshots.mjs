// Usage: node scripts/screenshots.mjs --base http://localhost:3123 [--out .pr-screenshots] [--status 200] /=home /login=login
// Captures a desktop and a mobile screenshot per route into --out as <name>-desktop.png / <name>-mobile.png.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { chromium } from "playwright";

const { values, positionals } = parseArgs({
  options: {
    base: { type: "string" },
    out: { type: "string", default: ".pr-screenshots" },
    status: { type: "string", default: "200" }, // use 404 to capture a not-found page
  },
  allowPositionals: true,
});

if (!values.base || positionals.length === 0) {
  console.error("Usage: node scripts/screenshots.mjs --base <url> [--out dir] <route=name>...");
  process.exit(1);
}

const VIEWPORTS = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
};

const specs = positionals.map((spec) => {
  const [route, name] = spec.split("=");
  if (!route?.startsWith("/") || !name) {
    console.error(`Bad route spec "${spec}", expected /path=name`);
    process.exit(1);
  }
  return { route, name };
});

mkdirSync(values.out, { recursive: true });
const browser = await chromium.launch();

try {
  for (const [label, viewport] of Object.entries(VIEWPORTS)) {
    const page = await browser.newPage({ viewport });
    for (const { route, name } of specs) {
      const response = await page.goto(new URL(route, values.base).href, {
        waitUntil: "networkidle",
      });
      if (response?.status() !== Number(values.status)) {
        throw new Error(`${route} responded ${response?.status()}, expected ${values.status}`);
      }
      const file = join(values.out, `${name}-${label}.png`);
      await page.screenshot({ path: file, fullPage: true });
      console.log(file);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
