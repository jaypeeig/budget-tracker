import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:net";
import { join, relative, sep } from "node:path";
import { parseArgs } from "node:util";

// WCAG 2.2 AA check with axe-core. Starts `next start` on a free port (run `pnpm build` first)
// against a throwaway database, then scans at desktop and mobile sizes in light and dark mode:
//   - every public route in src/app, plus a path that does not exist (it must answer 404)
//   - the pages behind sign-in, as the person who sees them: /pending (a pending user), /app (an
//     approved user with no accounts, then one with accounts, including the open add, edit and
//     delete-confirm states) and /admin (the admin, with a table of users in every state)
// Usage: node scripts/check-a11y.mjs [--base http://localhost:3000]
//   --base scans an already running server and skips the signed-in pages (no database to seed).
import { AxeBuilder } from "@axe-core/playwright";
import { createClient } from "@libsql/client";
import { hashPassword } from "better-auth/crypto";
import { chromium } from "playwright";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VIEWPORTS = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
};
const SCHEMES = ["light", "dark"];

const PASSWORD = "a11y-check-password-123";
const DB_FILE = ".data/a11y.db";
/** Routes that need a session. They are scanned per persona, not as a signed-out visitor. */
const PERSONAS = [
  { key: "pending user", email: "pending@a11y.test", route: "/pending" },
  { key: "approved user", email: "approved@a11y.test", route: "/app" },
  {
    key: "approved user with accounts",
    email: "accounts@a11y.test",
    route: "/app",
    // Buttons pressed in order (a view can be one name or a list), each view from a fresh page
    // load, to scan the state they open. The last two open the amount keypad dialog.
    views: [
      "Add account",
      "Edit BPI Savings",
      "Delete BPI Savings",
      ["Add account", "Starting balance (PHP) ₱0"],
      ["Edit BPI Savings", "Starting balance (PHP) ₱15,000.50"],
    ],
  },
  { key: "admin", email: "admin@a11y.test", route: "/admin" },
];
const GATED = new Set(PERSONAS.map((p) => p.route));
// A path that exists nowhere, to scan the not-found page too. It must answer 404.
const NOT_FOUND_ROUTE = "/this-page-does-not-exist";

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

/** Environment for the server we start: its own database, no email, never the real credentials. */
function serverEnv(base) {
  const env = { ...process.env };
  for (const name of [
    "TURSO_DATABASE_URL",
    "TURSO_AUTH_TOKEN",
    "DATABASE_AUTH_TOKEN",
    "BREVO_API_KEY",
    "EMAIL_FROM",
    "ADMIN_EMAIL",
  ]) {
    delete env[name];
  }
  return {
    ...env,
    DATABASE_URL: `file:${DB_FILE}`,
    BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
    BETTER_AUTH_URL: base,
  };
}

async function seedDatabase(env) {
  execFileSync(process.execPath, ["scripts/db-migrate.mjs"], { env, stdio: "ignore" });
  const client = createClient({ url: env.DATABASE_URL });
  const hash = await hashPassword(PASSWORD);
  const now = Date.now();
  // id, name, email, role, status, banned
  const users = [
    ["u-admin", "Jaypee Admin", "admin@a11y.test", "admin", "approved", 0],
    ["u-approved", "Ada Approved", "approved@a11y.test", null, "approved", 0],
    ["u-accounts", "Ana Accounts", "accounts@a11y.test", null, "approved", 0],
    ["u-pending", "Pat Pending", "pending@a11y.test", null, "pending", 0],
    ["u-pending-2", "Pia Pending", "pia@a11y.test", null, "pending", 0],
    ["u-disabled", "Dee Disabled", "dee@a11y.test", null, "approved", 1],
  ];
  for (const [id, name, email, role, status, banned] of users) {
    await client.execute({
      sql: "INSERT INTO user (id, name, email, email_verified, created_at, updated_at, role, banned, status) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?)",
      args: [id, name, email, now, now, role, banned, status],
    });
    await client.execute({
      sql: "INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at) VALUES (?, ?, 'credential', ?, ?, ?, ?)",
      args: [`account-${id}`, id, id, hash, now, now],
    });
  }
  // id, user, name, type, template, account number, starting balance in centavos
  const accounts = [
    ["acc-1", "u-accounts", "BPI Savings", "debit", "bpi", "1234 5678 90", 1_500_050],
    ["acc-2", "u-accounts", "GCash", "debit", "gcash", "0917 123 4567", 25_000],
    ["acc-3", "u-accounts", "Wallet", "debit", "on-hand", null, 0],
    ["acc-4", "u-accounts", "UnionBank Card", "credit", "unionbank", "4321", 500_000],
    ["acc-5", "u-accounts", "Maya", "debit", "maya", null, 10_000],
  ];
  for (const [id, userId, name, type, template, number, balance] of accounts) {
    await client.execute({
      sql: "INSERT INTO financial_account (id, user_id, name, type, template, account_number, currency, starting_balance_minor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'PHP', ?, ?, ?)",
      args: [id, userId, name, type, template, number, balance, now, now],
    });
  }
  client.close();
}

let server;
let base = values.base;
let env;
if (!base) {
  const port = await freePort();
  base = `http://localhost:${port}`;
  env = serverEnv(base);
  mkdirSync(".data", { recursive: true });
  rmSync(DB_FILE, { force: true });
  await seedDatabase(env);
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(port)],
    {
      stdio: "ignore",
      env,
    },
  );
}

const publicPaths = [...routes().filter((route) => !GATED.has(route)), NOT_FOUND_ROUTE];
const failures = [];
let scans = 0;
const browser = await chromium.launch();

async function scan(page, label, size, colorScheme) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  scans++;
  for (const v of violations) failures.push({ route: label, size, colorScheme, ...v });
}

async function signedInState(email) {
  const context = await browser.newContext();
  let response;
  // Better Auth allows 3 sign-ins per 10 seconds in production. Wait out a 429 and try again.
  for (let attempt = 0; attempt < 3; attempt++) {
    response = await context.request.post(new URL("/api/auth/sign-in/email", base).href, {
      data: { email, password: PASSWORD },
      headers: { origin: base },
    });
    if (response.status() !== 429) break;
    const seconds = Number(response.headers()["x-retry-after"]) || 10;
    await new Promise((resolve) => setTimeout(resolve, (seconds + 1) * 1000));
  }
  if (!response.ok()) throw new Error(`Could not sign in as ${email}: HTTP ${response.status()}`);
  const state = await context.storageState();
  await context.close();
  return state;
}

try {
  await waitFor(base, server);
  const states = [];
  // One at a time, so the sign-in rate limit is not hit by all personas at once.
  if (server) for (const persona of PERSONAS) states.push(await signedInState(persona.email));

  for (const colorScheme of SCHEMES) {
    for (const [size, viewport] of Object.entries(VIEWPORTS)) {
      const visitor = await browser.newContext({ viewport, colorScheme });
      for (const route of publicPaths) {
        const page = await visitor.newPage();
        const response = await page.goto(new URL(route, base).href, { waitUntil: "networkidle" });
        const expected = route === NOT_FOUND_ROUTE ? 404 : 200;
        if (response?.status() !== expected) {
          throw new Error(`${route} responded ${response?.status()}, expected ${expected}`);
        }
        await scan(page, route, size, colorScheme);
        await page.close();
      }
      await visitor.close();

      for (const [index, persona] of PERSONAS.entries()) {
        if (!states[index]) continue;
        const context = await browser.newContext({
          viewport,
          colorScheme,
          storageState: states[index],
        });
        const page = await context.newPage();
        await page.goto(new URL(persona.route, base).href, { waitUntil: "networkidle" });
        const landed = new URL(page.url()).pathname;
        if (landed !== persona.route) {
          throw new Error(`${persona.key} was sent from ${persona.route} to ${landed}`);
        }
        await scan(page, `${persona.route} (${persona.key})`, size, colorScheme);
        for (const view of persona.views ?? []) {
          const clicks = [view].flat();
          await page.goto(new URL(persona.route, base).href, { waitUntil: "networkidle" });
          for (const name of clicks) {
            await page.getByRole("button", { name, exact: true }).click();
          }
          await scan(
            page,
            `${persona.route} (${persona.key}: ${clicks.join(" > ")})`,
            size,
            colorScheme,
          );
        }
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  server?.kill();
  if (server)
    for (const suffix of ["", "-journal", "-wal", "-shm"])
      rmSync(`${DB_FILE}${suffix}`, { force: true });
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
const scanned = [
  ...publicPaths,
  ...(server
    ? PERSONAS.flatMap((p) => [
        `${p.route} as ${p.key}`,
        ...(p.views ?? []).map((v) => `${p.route} as ${p.key} after "${[v].flat().join(" > ")}"`),
      ])
    : []),
];
console.log(
  `WCAG 2.2 AA check passed: ${scanned.join(", ")} (${scans} scans: desktop+mobile, light+dark)`,
);
