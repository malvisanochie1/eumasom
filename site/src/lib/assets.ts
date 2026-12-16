import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

/** Finds site/public/assets from the source files or from the built cli in dist/. */
function assetsDir(): string {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let depth = 0; depth < 5; depth += 1) {
    const candidate = join(dir, 'public', 'assets');
    if (existsSync(candidate)) return candidate;
    dir = dirname(dir);
  }
  throw new Error('site/public/assets could not be found');
}

const DIR = assetsDir();
const versions = new Map<string, string>();

/**
 * The address of a shared asset, tagged with a fingerprint of its contents. Any change to the
 * file gives it a new address, so browsers and Firebase can never serve an old copy of it.
 */
export function asset(name: string): string {
  let version = versions.get(name);
  if (!version) {
    version = createHash('sha256')
      .update(readFileSync(join(DIR, name)))
      .digest('hex')
      .slice(0, 10);
    versions.set(name, version);
  }
  return `/assets/${name}?v=${version}`;
}
