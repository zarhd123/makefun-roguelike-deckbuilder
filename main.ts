// Lantern Trench — the hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with buildDossier from the vendored make.fun library,
// then validates the hand-in against the scorer's caps. Outside the grader's
// container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  cpSync, existsSync, mkdirSync, writeFileSync,
  readdirSync, statSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossier: Uint8Array | undefined;
try {
  dossier = buildDossier(out, caps);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`Lantern Trench hand-in refused: ${err.message}`);
  process.exitCode = 1;
}

if (dossier !== undefined) {
  writeFileSync(join(out, 'dossier.json'), dossier);
  const check = validateHandIn(out);
  console.log(
    `Lantern Trench hand-in: ${check.gameFiles} game files, ` +
    `${check.shots} screenshots, dossier ${dossier.length} bytes — ` +
    (check.ok ? 'OK' : 'CHECK FAILED'));
  if (!check.ok) process.exitCode = 1;
  console.log(summarizeDossier(dossier));
}

// The scorer caps each screenshot at 256 KiB and the dossier text at
// 160 KiB; fail loudly here instead of at grade time.
function validateHandIn(dir: string): { ok: boolean; gameFiles: number; shots: number } {
  let ok = true;
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  const gameFiles = walk(join(dir, 'game'));
  const shotFiles = existsSync(join(dir, 'screenshots'))
    ? readdirSync(join(dir, 'screenshots')) : [];
  if (shotFiles.length < 3 || shotFiles.length > caps.screenshots.max) {
    console.error(`hand-in: want 3-4 screenshots, found ${shotFiles.length}`);
    ok = false;
  }
  for (const name of shotFiles) {
    const size = statSync(join(dir, 'screenshots', name)).size;
    if (size > caps.screenshots.max_bytes) {
      console.error(`hand-in: ${name} is ${size} bytes, over the 256 KiB cap`);
      ok = false;
    }
  }
  if (!existsSync(join(dir, 'game', 'index.html'))) {
    console.error('hand-in: game/index.html missing');
    ok = false;
  }
  return { ok, gameFiles: gameFiles.length, shots: shotFiles.length };
}

// One line per source file the dossier carries — what the judge reads.
function summarizeDossier(dossierBytes: Uint8Array): string {
  const parsed = JSON.parse(new TextDecoder().decode(dossierBytes)) as { text?: string };
  const text = parsed.text ?? '';
  const heading = /^### (.+) \((\d+) lines, (\d+) bytes\)$/gm;
  const lines: string[] = [];
  let total = 0;
  let match: RegExpExecArray | null;
  while ((match = heading.exec(text)) !== null) {
    lines.push(`  ${match[1]} — ${match[2]} lines`);
    total += Number(match[3]);
  }
  return `dossier source: ${lines.length} files, ${total} bytes\n${lines.join('\n')}`;
}
