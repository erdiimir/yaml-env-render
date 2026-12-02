export interface RenderOptions {
  strict: boolean;
  env: Record<string, string | undefined>;
}

export interface RenderResult {
  output: string;
  used: string[];
  missing: string[];
}

export class MissingEnvError extends Error {
  readonly names: string[];

  constructor(names: string[]) {
    super(`missing environment variables: ${names.join(', ')}`);
    this.name = 'MissingEnvError';
    this.names = names;
  }
}

const PLACEHOLDER = /\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g;

export function renderTemplate(template: string, options: RenderOptions): RenderResult {
  const used = new Set<string>();
  const missing = new Set<string>();

  const output = template.replace(
    PLACEHOLDER,
    (_match: string, name: string, fallback: string | undefined) => {
      used.add(name);
      const value = options.env[name];
      if (value !== undefined && value !== '') {
        return value;
      }
      if (fallback !== undefined) {
        return fallback;
      }
      missing.add(name);
      return options.strict ? '' : `\${${name}}`;
    },
  );

  const missingNames = [...missing].sort();
  if (options.strict && missingNames.length > 0) {
    throw new MissingEnvError(missingNames);
  }

  return {
    output,
    used: [...used].sort(),
    missing: missingNames,
  };
}

export function findPlaceholders(template: string): string[] {
  const names = new Set<string>();
  const pattern = new RegExp(PLACEHOLDER.source, 'g');
  for (const match of template.matchAll(pattern)) {
    const name = match[1];
    if (name) {
      names.add(name);
    }
  }
  return [...names].sort();
}
