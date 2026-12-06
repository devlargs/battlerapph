import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const sourceDir = fileURLToPath(new URL('..', import.meta.url));
const sourceFiles = readdirSync(sourceDir).filter(
  (name) => name.endsWith('.ts') && !name.endsWith('.test.ts')
);

describe('platform-neutral package', () => {
  it.each(sourceFiles)('%s only imports sibling modules', (name) => {
    const source = readFileSync(join(sourceDir, name), 'utf8');
    const specifiers = [...source.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)].map((match) => match[1]);
    expect(specifiers.filter((specifier) => !specifier?.startsWith('./'))).toEqual([]);
  });

  it.each(sourceFiles)('%s does not touch browser or Node globals', (name) => {
    const source = readFileSync(join(sourceDir, name), 'utf8');
    expect(source).not.toMatch(/\b(window|document|localStorage|navigator|process\.env|require)\b/);
  });

  it('exports every module from the entry point', () => {
    const entry = readFileSync(join(sourceDir, 'index.ts'), 'utf8');
    const modules = sourceFiles.filter((name) => name !== 'index.ts').map((name) => name.slice(0, -3));
    for (const module of modules) {
      expect(entry).toContain(`from './${module}'`);
    }
  });
});
