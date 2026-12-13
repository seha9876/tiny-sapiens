import { describe, expect, it } from 'vitest';

// @types/node を入れていないため、Vite の ?raw で全ソースを文字列として読む（テストは除外）
const sources = import.meta.glob<string>(['./*.ts', '../data/*.ts', '!./*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/.*$/gm, '');
}

describe('architecture', () => {
  const files = Object.keys(sources);

  it('scans some files', () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(files.map((f) => [f]))('%s has no forbidden imports or APIs', (file) => {
    const src = stripComments(sources[file] ?? '');
    const specs = [...src.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map((m) => m[1] ?? '');
    for (const spec of specs) {
      expect(spec, `import ${spec}`).not.toMatch(/^preact(\/|$)|^@preact\/|\/ui(\/|$)|\/persistence(\/|$)/);
    }
    for (const word of ['Math.random', 'window', 'document', 'localStorage', 'Date']) {
      expect(new RegExp(`\\b${word.replace('.', '\\.')}\\b`).test(src), `uses ${word}`).toBe(false);
    }
  });
});
