// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { findBrokenLinks } from '../../scripts/check-links.mjs';

let root: string;

function write(file: string, text: string) {
  const full = path.join(root, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
}

beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-'));
  write('content/live.md', '---\ntitle: Live\n---\n');
  write('content/draft.md', '---\nhidden: true\n---\n[unchecked](/posts/nothing/)\n');
  write('content/unlisted.md', '---\nvisible: false\n---\n');
  write('src/lib/categories.ts', "const categories = [{ slug: 'ai', aliases: ['ml'] }];\n");
  write('wiki/concepts/rag.md', '[gone](/posts/removed/)\n');
});

afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

function check(body: string) {
  write('content/page.md', `---\ntitle: Page\n---\n${body}\n`);
  return findBrokenLinks(root)
    .filter(b => b.file === path.join('content', 'page.md'))
    .map(b => `${b.url} ${b.reason}`);
}

describe('findBrokenLinks', () => {
  it('accepts links that the site will contain', () => {
    expect(check([
      '[a](/posts/live/) [b](/posts/live#part) [c](https://haddley.github.io/posts/live/?x=1)',
      '[d](/posts/) [e](/posts/category/ai/) [f](/posts/category/ml/) [g](/topics/rag/)',
      '[h](https://example.com/posts/nothing/) [i](assets/images/page/a.webp)',
    ].join('\n'))).toEqual([]);
  });

  it('reports missing and hidden targets in every link form', () => {
    expect(check([
      '[a](/posts/removed/) [b](/posts/draft/)',
      '<a href="/posts/unlisted/">c</a> [d](https://haddley.github.io/posts/removed/)',
      '[e]: /posts/category/nothing/',
      '[f](/topics/nothing/)',
    ].join('\n'))).toEqual([
      '/posts/removed/ no such post',
      '/posts/draft/ post is hidden',
      '/posts/unlisted/ post is hidden',
      'https://haddley.github.io/posts/removed/ no such post',
      '/posts/category/nothing/ no such category',
      '/topics/nothing/ no such topic page',
    ]);
  });

  it('knows which wiki pages the site will contain', () => {
    write('wiki/posts/live.md', '');
    write('wiki/posts/draft.md', '');
    expect(check('[a](/wiki/) [b](/wiki/posts/live/) [c](/wiki/topics/rag/)')).toEqual([]);
    expect(check('[a](/wiki/posts/draft/) [b](/wiki/posts/unlisted/) [c](/wiki/topics/nothing/)')).toEqual([
      '/wiki/posts/draft/ no such wiki page',
      '/wiki/posts/unlisted/ no such wiki page',
      '/wiki/topics/nothing/ no such wiki page',
    ]);
  });

  it('ignores links shown as code', () => {
    expect(check('`[a](/posts/removed/)`\n````markdown\n```\n[b](/posts/removed/)\n```\n````')).toEqual([]);
  });

  it('checks topic pages, not hidden posts', () => {
    expect(findBrokenLinks(root).map(b => b.file)).toContain(path.join('wiki', 'concepts', 'rag.md'));
    expect(findBrokenLinks(root).map(b => b.file)).not.toContain(path.join('content', 'draft.md'));
  });
});
