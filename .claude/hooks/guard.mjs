// PreToolUse hook: blocks git commands that skip hooks or rewrite shared history.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PROTECTED = 'hooks and history are protected; ask the user to run it themselves.';

const shortFlagsWith = (letter) => (a) => /^-[a-zA-Z]+$/.test(a) && a.includes(letter);

export function findViolation(command) {
  if (command.includes('--no-verify')) return `Blocked --no-verify: ${PROTECTED}`;
  if (/\bgit\b.*core\.hooksPath/i.test(command)) {
    return `Blocked core.hooksPath override: ${PROTECTED}`;
  }
  for (const segment of command.split(/&&|\|\||[;|\n]/)) {
    const args = segment.trim().split(/\s+/);
    const isGit = args.includes('git') || args.some((a) => /(^|[\\/])git(\.exe)?$/.test(a));
    if (isGit && args.includes('commit') && args.some(shortFlagsWith('n'))) {
      return `Blocked git commit -n (skips hooks): ${PROTECTED}`;
    }
    if (isGit && args.includes('push')) {
      const flag = args.find(
        (a) =>
          shortFlagsWith('f')(a) || a.startsWith('--force') || (a.startsWith('+') && a.length > 1),
      );
      if (flag) return `Blocked git push ${flag} (force push): ${PROTECTED}`;
    }
  }
  if (/\bgit\b/.test(command) && /\bpush\b.*--force/.test(command)) {
    return `Blocked force push (also matched inside quoted text): ${PROTECTED}`;
  }
  return null;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let command = '';
  try {
    command = JSON.parse(readFileSync(0, 'utf8')).tool_input?.command ?? '';
  } catch {
    process.stderr.write('guard: could not parse hook input, allowing the command\n');
    process.exit(0);
  }
  const reason = findViolation(command);
  if (reason) {
    process.stderr.write(`${reason}\n`);
    process.exit(2);
  }
}
