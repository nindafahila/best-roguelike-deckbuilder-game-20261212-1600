// Sunken Stair Relics — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (game/index.html plus its ES
// modules and stylesheet; no library, no build step, no network request).
// This program copies game/ and screenshots/ from beside this file into the
// output directory (/output in the grader, $MAKEFUN_OUTPUT_DIR elsewhere)
// and writes dossier.json there with buildDossier from the vendored
// make.fun library, under the scorer's caps for this bounty.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The bounty gate's caps: game/ at most 993 entries and 48 MiB, paths at
// most 1000 UTF-8 bytes, 3-4 screenshots of at most 256 KiB each, and the
// dossier's source text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output from the entrant, so name the refusal
  // here, where a local run can read it before submitting.
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
