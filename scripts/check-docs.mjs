// Documentation hygiene: checks that what the docs say is still true of the repo.
//   - every `pnpm <script>` in the docs exists, and every script is documented in the README
//   - every setting the code reads is in .env.example, and no setting there is dead
//   - every repo path in the docs exists, and every relative link resolves
//   - every .claude rule, agent and skill is listed in README.md and CLAUDE.md
//   - every folder in src/ appears in the README layout
// Usage: node scripts/check-docs.mjs     (exit 1 with a list of problems)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const read = (path) => readFileSync(path, "utf8");
const problems = [];
const problem = (file, line, message) =>
  problems.push(`${file}${line ? `:${line}` : ""}  ${message}`);

function walk(dir, keep) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path, keep) : keep(path) ? [path] : [];
  });
}

const DOCS = ["README.md", "CLAUDE.md", ...walk(".claude", (p) => p.endsWith(".md"))];
const pkg = JSON.parse(read("package.json"));
const scripts = new Set(Object.keys(pkg.scripts));

/** Code spans and fenced code in a markdown file, with their line numbers. */
function codeSpans(file) {
  const spans = [];
  let fenced = false;
  read(file)
    .split("\n")
    .forEach((text, index) => {
      if (text.trimStart().startsWith("```")) {
        fenced = !fenced;
        return;
      }
      if (fenced) spans.push({ line: index + 1, text });
      else for (const m of text.matchAll(/`([^`]+)`/g)) spans.push({ line: index + 1, text: m[1] });
    });
  return spans;
}

// 1. pnpm scripts ---------------------------------------------------------------------------
const PNPM_OWN = new Set([
  "install",
  "i",
  "add",
  "remove",
  "rm",
  "update",
  "up",
  "exec",
  "dlx",
  "create",
  "run",
  "approve-builds",
  "store",
  "why",
  "list",
  "ls",
  "outdated",
  "audit",
  "config",
  "prune",
  "rebuild",
  "dedupe",
  "link",
  "env",
  "self-update",
  "-v",
  "--version",
]);
for (const file of DOCS) {
  for (const { line, text } of codeSpans(file)) {
    for (const m of text.matchAll(/\bpnpm (?:run )?([a-z][\w:-]*)/g)) {
      if (!PNPM_OWN.has(m[1]) && !scripts.has(m[1]))
        problem(file, line, `mentions \`pnpm ${m[1]}\`, but package.json has no such script`);
    }
  }
}
const readme = read("README.md");
for (const name of scripts) {
  if (["prepare", "vercel-build"].includes(name)) continue; // run by tools, not by people
  if (!new RegExp(`pnpm ${name.replace(/[:]/g, "\\:")}(?![\\w:-])`).test(readme))
    problem("README.md", 0, `script \`${name}\` is not in the commands table`);
}

// 2. settings --------------------------------------------------------------------------------
const CODE_FILES = [
  ...walk("src", (p) => /\.tsx?$/.test(p)),
  ...walk("scripts", (p) => p.endsWith(".mjs")),
  "drizzle.config.ts",
  "next.config.ts",
];
const ENV_IGNORED = new Set(["NODE_ENV", "CI", "VERCEL_ENV", "PORT"]);
const used = new Map();
for (const file of CODE_FILES) {
  for (const m of read(file).matchAll(/\b(?:process\.env|env)\.([A-Z][A-Z0-9_]+)\b/g)) {
    if (!ENV_IGNORED.has(m[1]) && !used.has(m[1])) used.set(m[1], file);
  }
}
const example = read(".env.example");
const exampleVars = new Set([...example.matchAll(/^#?\s*([A-Z][A-Z0-9_]+)=/gm)].map((m) => m[1]));
for (const [name, file] of used) {
  if (!example.includes(name))
    problem(".env.example", 0, `${name} is read in ${file} but not documented here`);
}
for (const name of exampleVars) {
  if (!used.has(name)) problem(".env.example", 0, `${name} is documented but no code reads it`);
}

// 3. paths and links ---------------------------------------------------------------------------
const ROOT_DIRS = ["src/", "scripts/", ".claude/", "tests/", "drizzle/", ".github/", "public/"];
const ROOT_FILES = new Set([
  "README.md",
  "CLAUDE.md",
  "AGENTS.md",
  "package.json",
  "tsconfig.json",
  "renovate.json",
  "mise.toml",
  ".env.example",
  ".oxlintrc.json",
  ".oxfmtrc.json",
  "vitest.config.mts",
  "vitest.setup.ts",
  "components.json",
  "drizzle.config.ts",
  "next.config.ts",
  "pnpm-workspace.yaml",
]);
const MARKDOWN_HOMES = ["", ".claude/rules/", ".claude/agents/"];
for (const file of DOCS) {
  for (const { line, text } of codeSpans(file)) {
    for (const raw of text.split(/[\s,]+/)) {
      if (/[<>*{}$…]/.test(raw) || raw === "...") continue;
      const piece = raw
        .replace(/^@\//, "src/")
        .replace(/[.,:;)]+$/, "")
        .replace(/:\d+$/, "");
      const isPath = ROOT_DIRS.some((d) => piece.startsWith(d)) || ROOT_FILES.has(piece);
      if (isPath && !existsSync(piece))
        problem(file, line, `refers to \`${piece}\`, which does not exist`);
      if (
        /^[\w.-]+\.md$/.test(piece) &&
        !ROOT_FILES.has(piece) &&
        !MARKDOWN_HOMES.some((h) => existsSync(h + piece))
      ) {
        problem(file, line, `refers to \`${piece}\`, which does not exist`);
      }
    }
  }
  read(file)
    .split("\n")
    .forEach((text, index) => {
      for (const m of text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
        const target = m[1];
        if (/^[a-z]+:/i.test(target) || target.includes("<")) continue; // web link or template placeholder
        const base = file.includes("/") ? file.slice(0, file.lastIndexOf("/") + 1) : "";
        if (!existsSync(base + target) && !existsSync(target))
          problem(file, index + 1, `link to \`${target}\` does not resolve`);
      }
    });
}

// 4. every rule, agent and skill is listed -----------------------------------------------------
const mentions = (text, name, folder) =>
  text.includes(`\`${name}\``) ||
  text.includes(`\`${name}.md\``) ||
  text.includes(`${folder}/${name}.md`) ||
  text.includes(`${folder}/${name}/`) ||
  text.includes(`${folder}/${name}\``);
const claude = read("CLAUDE.md");
const names = (dir, suffix) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((n) => n.endsWith(suffix))
        .map((n) => n.slice(0, -suffix.length))
    : [];
const skillDirs = existsSync(".claude/skills")
  ? readdirSync(".claude/skills").filter((n) => statSync(join(".claude/skills", n)).isDirectory())
  : [];
const GROUPS = [
  ["rule", names(".claude/rules", ".md"), ".claude/rules"],
  ["agent", names(".claude/agents", ".md"), ".claude/agents"],
  ["skill", skillDirs, ".claude/skills"],
];
for (const [kind, list, folder] of GROUPS) {
  for (const name of list) {
    if (!mentions(readme, name, folder))
      problem("README.md", 0, `${kind} \`${name}\` is not listed`);
    if (!mentions(claude, name, folder))
      problem("CLAUDE.md", 0, `${kind} \`${name}\` is not listed`);
  }
}
for (const dir of skillDirs) {
  const file = `.claude/skills/${dir}/SKILL.md`;
  if (!existsSync(file)) problem(file, 0, "missing");
  else {
    const front = read(file).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
    if (!new RegExp(`^name:\\s*${dir}\\s*$`, "m").test(front))
      problem(file, 0, `frontmatter name must be "${dir}"`);
    if (!/^description:\s*\S/m.test(front)) problem(file, 0, "frontmatter needs a description");
  }
}

// 5. the README layout covers every folder in src ----------------------------------------------
const readmeSpans = codeSpans("README.md").map((s) => s.text);
for (const dir of readdirSync("src").filter((n) => statSync(join("src", n)).isDirectory())) {
  if (!readmeSpans.some((text) => text.startsWith(`src/${dir}`)))
    problem("README.md", 0, `the layout table does not mention \`src/${dir}\``);
}

if (problems.length) {
  console.error(`Docs check failed: ${problems.length} problem(s)\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error("\nFix the docs (or the code), or run the docs-hygiene skill.");
  process.exit(1);
}
console.log(
  `Docs check passed: ${DOCS.length} files, ${scripts.size} scripts, ${used.size} settings`,
);
