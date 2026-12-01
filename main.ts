// tiny-robot-coffee-buddy-01 — "Tiny Robot Coffee Buddy"
// Writes the repository-held artwork to the harness output directory.
// Deterministic: the same bytes are written on every run. Stdlib only,
// no network, no randomness.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = resolve(
  (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim() || "/output",
);
const here = dirname(fileURLToPath(import.meta.url));

mkdirSync(outDir, { recursive: true });
const png = readFileSync(join(here, "entry.png"));
writeFileSync(join(outDir, "entry.png"), png);
