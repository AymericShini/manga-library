import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export function useTempDir(): { path: string; cleanup: () => void } {
  const dir = mkdtempSync(path.join(tmpdir(), "manga-library-test-"));
  return { path: dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}
