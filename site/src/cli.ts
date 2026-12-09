import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { renderSample, renderStaticPages } from './pages';
import { sampleSchema } from './sample';

const USAGE = `Usage:
  cli page   --input <sample.json> --out <folder> --page-url <url> --media-base <url> [--capture]
  cli static --out <folder>`;

function writeAll(folder: string, files: Record<string, string>): void {
  mkdirSync(folder, { recursive: true });
  for (const [name, content] of Object.entries(files)) writeFileSync(join(folder, name), content);
}

function main(argv: string[]): void {
  const [command, ...rest] = argv;
  const { values } = parseArgs({
    args: rest,
    options: {
      input: { type: 'string' },
      out: { type: 'string' },
      'page-url': { type: 'string' },
      'media-base': { type: 'string' },
      capture: { type: 'boolean', default: false },
    },
  });
  if (!values.out) throw new Error(USAGE);

  if (command === 'page') {
    if (!values.input || !values['page-url'] || !values['media-base']) throw new Error(USAGE);
    const sample = sampleSchema.parse(JSON.parse(readFileSync(values.input, 'utf8')));
    writeAll(
      values.out,
      renderSample(sample, {
        pageUrl: values['page-url'],
        mediaBase: values['media-base'],
        capture: values.capture,
      }) as unknown as Record<string, string>,
    );
    return;
  }

  if (command === 'static') {
    writeAll(values.out, renderStaticPages());
    cpSync(new URL('../public/assets', import.meta.url), join(values.out, 'assets'), {
      recursive: true,
    });
    return;
  }

  throw new Error(USAGE);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Page build failed');
  process.exitCode = 1;
}
