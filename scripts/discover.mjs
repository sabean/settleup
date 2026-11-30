// Finds the plugin-style modules in src/<kind>/ so that adding a feature means adding one file.
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
export const KINDS = ['splits', 'exports', 'plugins'];

/** File names (sorted) in src/<kind>/. Files starting with "_" are ignored. */
export function listModules(kind, src = SRC) {
  return readdirSync(join(src, kind))
    .filter((f) => f.endsWith('.js') && !f.startsWith('_'))
    .sort();
}

export async function loadModules(kind, src = SRC) {
  return Promise.all(
    listModules(kind, src).map(async (file) => ({
      file,
      mod: await import(pathToFileURL(join(src, kind, file)).href),
    })),
  );
}
