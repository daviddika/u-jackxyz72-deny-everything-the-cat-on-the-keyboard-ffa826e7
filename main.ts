// Deny Everything: The Cat on the Keyboard
// One picture carries the whole gag, so the program's only job is to
// deliver the shipped image to the grader unchanged.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));

// Prefer the copy beside this file; accept one in the working directory
// too, so the entry runs however the harness launches it.
const places = [join(scriptDir, "entry.png"), join(process.cwd(), "entry.png")];
const picture = places.find((place) => existsSync(place));

if (!picture) {
  throw new Error("entry.png is missing beside main.ts and in the working directory");
}

// The gate accepts a whole PNG of at most 1 MiB; refuse to hand over
// anything else so a corrupt asset fails here, not at grading.
const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!readFileSync(picture).subarray(0, signature.length).equals(signature)) {
  throw new Error("entry.png is not a PNG file");
}
if (statSync(picture).size > 1024 * 1024) {
  throw new Error("entry.png exceeds the 1 MiB gate limit");
}

mkdirSync("/output", { recursive: true });
copyFileSync(picture, "/output/entry.png");
