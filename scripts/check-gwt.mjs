// Enforces Given / When / Then structure in unit tests:
//   describe("Unit") > describe("Given ...") > [describe("When ...")] > it("Then ...")
// The When block is optional: small pure functions need only one describe per Given.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const TEST_FILE = /\.test\.tsx?$/;
const LINE = /^(\s*)(describe|it)\(\s*(["'`])(.*?)\3/;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (TEST_FILE.test(name)) yield path;
  }
}

const errors = [];

for (const file of walk("src")) {
  const stack = []; // describe titles, with indent
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((text, i) => {
      const m = LINE.exec(text);
      if (!m) return;
      const [, indent, kind, , title] = m;
      while (stack.length && stack.at(-1).indent >= indent.length) stack.pop();
      const where = `${file}:${i + 1}`;

      if (kind === "describe") {
        if (stack.length === 0) {
          if (/^(given|when|then)\b/i.test(title))
            errors.push(`${where} top-level describe must name the unit, not "${title}"`);
        } else if (!/^(Given|When) /.test(title)) {
          errors.push(`${where} nested describe must start with "Given " or "When ": "${title}"`);
        }
        stack.push({ indent: indent.length, title });
        return;
      }

      if (!title.startsWith("Then "))
        errors.push(`${where} it() must start with "Then ": "${title}"`);
      const g = stack.findIndex((s) => s.title.startsWith("Given "));
      const w = stack.findIndex((s) => s.title.startsWith("When "));
      if (g === -1) errors.push(`${where} it() must sit inside a describe("Given ...")`);
      else if (w !== -1 && w < g) {
        errors.push(`${where} describe("When ...") must be nested inside describe("Given ...")`);
      }
    });
}

if (errors.length) {
  console.error(`GWT check failed:\n${errors.map((e) => `  ${e}`).join("\n")}`);
  process.exit(1);
}
console.log("GWT check passed");
