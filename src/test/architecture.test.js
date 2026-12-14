import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Executable architecture rules. They fail the build if someone adds a shortcut import
 * that breaks feature independence. ESLint enforces the same rules in the editor.
 */
const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(js|jsx)$/.test(name) && !/\.test\.jsx?$/.test(name) ? [path] : [];
  });
}

/** Every import in a file, normalised to an "@/..." path. */
function importsOf(file) {
  const text = readFileSync(file, 'utf8');
  const specifiers = [...text.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  return specifiers
    .filter((s) => s.startsWith('@/') || s.startsWith('.'))
    .map((s) =>
      s.startsWith('.')
        ? '@/' +
          relative(SRC, resolve(dirname(file), s))
            .split(sep)
            .join('/')
        : s,
    );
}

const layer = (file) => relative(SRC, file).split(sep);
const files = sourceFiles(SRC);

describe('architecture', () => {
  it('shared/ depends on nothing above it', () => {
    const violations = files
      .filter((f) => layer(f)[0] === 'shared')
      .flatMap((f) =>
        importsOf(f)
          .filter((i) => /^@\/(features|app|mocks)\//.test(i))
          .map((i) => `${relative(SRC, f)} → ${i}`),
      );
    expect(violations).toEqual([]);
  });

  it('features never import other features, app/ or mocks/', () => {
    const violations = files
      .filter((f) => layer(f)[0] === 'features')
      .flatMap((f) => {
        const own = layer(f)[1];
        return importsOf(f)
          .filter((i) => /^@\/(app|mocks)\//.test(i) || (i.startsWith('@/features/') && i.split('/')[2] !== own))
          .map((i) => `${relative(SRC, f)} → ${i}`);
      });
    expect(violations).toEqual([]);
  });

  it('app/ uses features only through their public index', () => {
    const violations = files
      .filter((f) => layer(f)[0] === 'app')
      .flatMap((f) =>
        importsOf(f)
          .filter((i) => /^@\/features\/[^/]+\/.+/.test(i))
          .map((i) => `${relative(SRC, f)} → ${i}`),
      );
    expect(violations).toEqual([]);
  });

  it('every feature exposes a public API', () => {
    const features = readdirSync(join(SRC, 'features'));
    expect(features.length).toBeGreaterThanOrEqual(3);
    for (const name of features) expect(() => statSync(join(SRC, 'features', name, 'index.js'))).not.toThrow();
  });
});
