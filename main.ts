// The Mended Atlas: hand-in program. Copies the static game and its screenshots
// into the output directory, then writes the dossier the judge reads.
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = import.meta.dirname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps; only text_max_bytes changes the dossier bytes.
const gateCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyFolder(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in the repository`);
  const to = join(outputDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true, dereference: false });
}

mkdirSync(outputDir, { recursive: true });
copyFolder('game');
copyFolder('screenshots');
writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, gateCaps));
console.log(`mended atlas: game, screenshots and dossier written to ${outputDir}`);
