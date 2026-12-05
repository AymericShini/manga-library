// Stop hook: the agent cannot finish while the project's fast check fails.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Set per project to its fast check (unit tests, lint); quote the same command in AGENTS.md.
export const FAST_CHECK = "npm run check:fast";

const TAIL_LINES = 30;

export function stopDecision(input, command, run) {
  if (!command) {
    return {
      code: 0,
      message:
        "stop-check: no fast check configured; set FAST_CHECK in .claude/hooks/stop-check.mjs",
    };
  }
  if (input.stop_hook_active) return { code: 0, message: "" };
  const result = run(command);
  if (result.status === 0) return { code: 0, message: "" };
  const tail = result.output
    .trimEnd()
    .split("\n")
    .slice(-TAIL_LINES)
    .join("\n");
  return {
    code: 2,
    message: `Fast check failed. Fix it before finishing:\n${tail}`,
  };
}

function runShell(cmd) {
  const r = spawnSync(cmd, { shell: true, encoding: "utf8" });
  return {
    status: r.status ?? 1,
    output: `${r.stdout ?? ""}${r.stderr ?? ""}`,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    input = {};
  }
  const { code, message } = stopDecision(input, FAST_CHECK, runShell);
  if (message) process.stderr.write(`${message}\n`);
  process.exit(code);
}
