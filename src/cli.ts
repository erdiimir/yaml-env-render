import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

import { MissingEnvError, renderTemplate } from './template.ts';

export interface CliOptions {
  file: string;
  strict: boolean;
  overrides: Record<string, string>;
  help: boolean;
}

export function parseCli(argv: string[]): CliOptions {
  const options: CliOptions = {
    file: '',
    strict: false,
    overrides: {},
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--strict') {
      options.strict = true;
      continue;
    }
    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }
    if (arg === '--env') {
      const pair = argv[index + 1];
      index += 1;
      if (!pair) {
        throw new Error('--env requires KEY=VALUE');
      }
      addOverride(options, pair);
      continue;
    }
    if (arg.startsWith('--env=')) {
      addOverride(options, arg.slice('--env='.length));
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`unknown option: ${arg}`);
    }
    if (options.file) {
      throw new Error('only one template file is supported');
    }
    options.file = arg;
  }

  if (!options.help && !options.file) {
    throw new Error('template file is required');
  }
  return options;
}

function addOverride(options: CliOptions, pair: string): void {
  const split = pair.indexOf('=');
  if (split <= 0) {
    throw new Error('--env requires KEY=VALUE');
  }
  const key = pair.slice(0, split);
  const value = pair.slice(split + 1);
  options.overrides[key] = value;
}

export function run(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
): number {
  let options: CliOptions;
  try {
    options = parseCli(argv);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  }

  if (options.help) {
    console.log(usage());
    return 0;
  }

  try {
    const template = readFileSync(options.file, 'utf8');
    const result = renderTemplate(template, {
      strict: options.strict,
      env: { ...env, ...options.overrides },
    });
    process.stdout.write(result.output.endsWith('\n') ? result.output : `${result.output}\n`);
    if (result.missing.length > 0) {
      console.error(`missing env: ${result.missing.join(', ')}`);
    }
    return 0;
  } catch (error) {
    if (error instanceof MissingEnvError) {
      console.error(`missing env: ${error.names.join(', ')}`);
      return 1;
    }
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  }
}

function usage(): string {
  return [
    'Usage: yamlgen <template.yml> [--strict] [--env KEY=value]',
    '',
    'Renders ${NAME} and ${NAME:-fallback} placeholders from the environment.',
  ].join('\n');
}

function main(): void {
  process.exitCode = run(process.argv.slice(2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
