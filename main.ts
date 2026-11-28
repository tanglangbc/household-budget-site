// HomeBudget's hand-in program (Node 22+, standard library only).
//
// The entry is the static site in app/ next to this file: plain HTML, CSS and
// ES modules, no build step, nothing fetched from another origin. This program
// hands it in by copying app/ and screenshots/ into the grader's output
// directory and writing /output/dossier.json with the kit's vendored library,
// which the scorer rebuilds from the same files and compares byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.)
// Serve the site while you work with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate caps the whole of /output at 1,000 entries and 64 MiB, shared by
// app/, screenshots/ and dossier.json — so refuse early rather than hand in
// an oversize entry.
function countEntries(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    total += 1;
    if (lstatSync(path).isDirectory()) total += countEntries(path);
  }
  return total;
}

function totalBytes(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = lstatSync(path);
    if (st.isDirectory()) total += totalBytes(path);
    else if (st.isFile()) total += st.size;
  }
  return total;
}

// Every refusal buildDossier would make of the output directory, one line
// each. buildDossier itself stops at the first refusal; this lists them all
// so a local run shows everything to fix at once.
function listRefusals(dir) {
  const found = [];
  const appDir = join(dir, "app");
  const shotsDir = join(dir, "screenshots");
  if (!existsSync(join(appDir, "index.html"))) {
    found.push("app/index.html is missing — the site cannot be handed in without it");
  } else if (lstatSync(join(appDir, "index.html")).size > 1048576) {
    found.push("app/index.html is over the 1 MiB cap");
  }
  if (existsSync(appDir)) {
    const entries = countEntries(appDir);
    if (entries > 993) found.push(`app/ holds ${entries} entries, over the 993 cap`);
    const bytes = totalBytes(appDir);
    if (bytes > 16777216) found.push(`app/ holds ${bytes} bytes, over the 16 MiB cap`);
  } else {
    found.push("app/ is missing");
  }
  if (!existsSync(shotsDir)) {
    found.push("screenshots/ is missing");
  } else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith(".")).sort();
    if (shots.length === 0) found.push("screenshots/ holds no image");
    if (shots.length > 4) found.push(`screenshots/ holds ${shots.length} files, over the 4 cap`);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`screenshots/${name} has a name the gate refuses`);
      }
      if (lstatSync(path).size > 262144) {
        found.push(`screenshots/${name} is over the 256 KiB cap`);
      }
      const head = readFileSync(path).subarray(0, 8);
      const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) found.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return found;
}

const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");
if (!existsSync(join(appDir, "index.html"))) {
  throw new Error("app/index.html is missing — the site cannot be handed in without it");
}
const appEntries = countEntries(appDir);
const shotEntries = existsSync(shotsDir) ? readdirSync(shotsDir).length : 0;
if (appEntries > 993) throw new Error(`app/ holds ${appEntries} entries, over the 993 cap`);
if (shotEntries > 4) throw new Error(`screenshots/ holds ${shotEntries} files, over the 4 cap`);

mkdirSync(outputDir, { recursive: true });
cpSync(appDir, join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

try {
  writeFileSync(
    join(outputDir, "dossier.json"),
    buildDossier(outputDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      app_max_files: 993,
      app_max_bytes: 16777216,
    }),
  );
} catch (err) {
  const refusals = listRefusals(outputDir);
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of refusals) console.error(`  ${line}`);
  process.exitCode = 1;
  process.exit(1);
}

console.log(`handed in ${appEntries} app entries and ${shotEntries} screenshots to ${outputDir}`);
