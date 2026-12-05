// Fails when a rule id in docs/domain-rules.md has no test, unless a later slice is listed as building it.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const ruleIds = [...readFileSync("docs/domain-rules.md", "utf8").matchAll(/^\| (R-[A-Z]+-\d{3}) \|/gm)].map(
  (m) => m[1],
);
const pending = new Set(
  readFileSync("scripts/rule-coverage-pending.txt", "utf8")
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*/, "").trim())
    .filter(Boolean),
);

function testFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return testFiles(full);
    return /\.(test|spec)\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

const testText = ["src", "e2e"]
  .flatMap(testFiles)
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");
// Only tests that run count: test(...), it(...) and their .each forms. .skip and .todo do not.
const testedIds = new Set(
  [...testText.matchAll(/\b(?:test|it)(?:\.each\(.*?\))?\(\s*["'`](R-[A-Z]+-\d{3}):/g)].map((m) => m[1]),
);

const missing = ruleIds.filter((id) => !testedIds.has(id) && !pending.has(id));
const stale = [...pending].filter((id) => testedIds.has(id));
const unknown = [...pending].filter((id) => !ruleIds.includes(id));

if (missing.length) console.error(`Rules with no test: ${missing.join(", ")}`);
if (stale.length) console.error(`Rules tested but still listed as pending, remove them: ${stale.join(", ")}`);
if (unknown.length) console.error(`Pending ids that are not rules: ${unknown.join(", ")}`);
if (missing.length || stale.length || unknown.length) process.exit(1);
console.log(`Rule coverage: ${testedIds.size} tested, ${pending.size} planned for later slices.`);
