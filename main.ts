// tiny-robot-coffee-buddy-01 — "Tiny Robot Coffee Buddy"
// Writes the repository-held artwork to the harness output directory.
// Deterministic: the same bytes are written on every run. Stdlib only,
// no network, no randomness.
// Revision 1 (2026-12-01): validate the artwork before writing it out —
// a truncated or corrupted entry.png must fail loudly instead of
// silently submitting an invalid image to the gate.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1_048_576; // competition gate: at most 1 MiB

function validatePng(png: Buffer): void {
  if (png.length === 0 || png.length > MAX_BYTES) {
    throw new Error(`entry.png size ${png.length} outside 1..${MAX_BYTES} bytes`);
  }
  if (!png.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("entry.png is missing its PNG signature");
  }
  // IHDR width/height are big-endian uint32 at offsets 16 and 20.
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    throw new Error(`entry.png must be 1024x1024, got ${width}x${height}`);
  }
}

const outDir = resolve(
  (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim() || "/output",
);
const here = dirname(fileURLToPath(import.meta.url));

mkdirSync(outDir, { recursive: true });
const png = readFileSync(join(here, "entry.png"));
validatePng(png);
const outPath = join(outDir, "entry.png");
writeFileSync(outPath, png);
// Revision 2 (2026-12-01): read back what was written and compare bytes,
// so a short write or filesystem hiccup is caught here, not by the gate.
const written = readFileSync(outPath);
if (!written.equals(png)) {
  throw new Error("written entry.png does not match the source artwork");
}
