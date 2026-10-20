import { readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

export function loadTestEnv() {
  return parseEnv(
    readFileSync(path.resolve(process.cwd(), ".env.test"), "utf8")
  ) as Record<string, string>;
}
