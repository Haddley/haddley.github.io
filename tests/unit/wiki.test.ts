// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { DEFAULT_FILTER, filterGraph, neighbourhood, timelineOrder, wikiHref, type WikiGraphData } from '../../src/lib/wiki-graph';
import { loadWiki, renderWikiDoc, toReadingMarkdown } from '../../src/lib/wiki';

const graph: WikiGraphData = {
  nodes: [
    { id: 'posts/one', type: 'post', title: 'Docker', date: '2024-01-01', category: 'DevOps', tags: ['containers'] },
    { id: 'posts/two', type: 'post', title: 'Docker again', date: '2025-01-01', category: 'DevOps' },
    { id: 'posts/alone', type: 'post', title: 'Maps', date: '2023-01-01', category: 'Maps' },
    { id: 'topics/docker', type: 'topic', title: 'Docker' },
    { id: 'tags/containers', type: 'tag', title: '#containers' },
  ],
  links: [
    { source: 'posts/two', target: 'posts/one', kind: 'builds-on' },
    { source: 'topics/docker', target: 'posts/two', kind: 'topic' },
    { source: 'posts/one', target: 'tags/containers', kind: 'tag' },
  ],
};
const ids = (g: WikiGraphData) => g.nodes.map(n => n.id);

describe('wiki graph', () => {
  it('shows tags by default, can hide them, and can hide orphans', () => {
    expect(ids(filterGraph(graph, DEFAULT_FILTER))).toEqual(['posts/one', 'posts/two', 'posts/alone', 'topics/docker', 'tags/containers']);
    expect(ids(filterGraph(graph, { ...DEFAULT_FILTER, tags: false }))).toEqual(['posts/one', 'posts/two', 'posts/alone', 'topics/docker']);
    expect(ids(filterGraph(graph, { ...DEFAULT_FILTER, orphans: false }))).toEqual(['posts/one', 'posts/two', 'topics/docker', 'tags/containers']);
  });

  it('searches titles, categories and tags, and keeps only links between matches', () => {
    expect(ids(filterGraph(graph, { ...DEFAULT_FILTER, query: 'docker devops' }))).toEqual(['posts/one', 'posts/two']);
    const noTags = { ...DEFAULT_FILTER, tags: false, query: 'containers' };
    expect(ids(filterGraph(graph, noTags))).toEqual(['posts/one']);
    expect(filterGraph(graph, noTags).links).toEqual([]);
    // With tags shown, the tag itself matches, and its link to the post stays
    expect(ids(filterGraph(graph, { ...DEFAULT_FILTER, query: 'containers' }))).toEqual(['posts/one', 'tags/containers']);
    expect(filterGraph(graph, { ...DEFAULT_FILTER, query: 'containers' }).links).toHaveLength(1);
  });

  it('finds the neighbours of a page to a depth, in both directions', () => {
    expect(ids(neighbourhood(graph, 'posts/two', 1))).toEqual(['posts/one', 'posts/two', 'topics/docker']);
    expect(ids(neighbourhood(graph, 'posts/two', 2))).toEqual(['posts/one', 'posts/two', 'topics/docker', 'tags/containers']);
  });

  it('plays posts in date order, with each topic just before its first post', () => {
    expect(timelineOrder(graph)).toEqual(['posts/alone', 'tags/containers', 'posts/one', 'topics/docker', 'posts/two']);
  });

  it('gives tags no page', () => {
    expect(wikiHref('posts/one')).toBe('/wiki/posts/one/');
    expect(wikiHref('tags/containers')).toBeNull();
  });
});

describe('wiki pages', () => {
  it('publishes pages for visible posts only, and every link has two ends', async () => {
    const { graph: built, docs } = await loadWiki();
    const posts = [...docs.values()].filter(d => d.kind === 'posts');
    expect(posts.length).toBeGreaterThan(300);
    for (const doc of posts) {
      const { data } = matter(fs.readFileSync(path.join(process.cwd(), 'content', `${doc.slug}.md`), 'utf8'));
      expect(data.hidden === true || data.visible === false, doc.slug).toBe(false);
    }
    const known = new Set(ids(built));
    for (const link of built.links) expect(known.has(link.source) && known.has(link.target)).toBe(true);
  });

  it('links a topic quote to the wiki page of its post, and drops one from an unpublished post', () => {
    const titles: Record<string, string> = { one: 'First [post]' };
    const out = toReadingMarkdown(
      '- Kept claim.\n  > "kept words" — one\n- Lost claim.\n  > "lost words" — draft\n![chart](assets/a.png) and [rel](page.html)',
      slug => titles[slug] ?? null);
    expect(out).toContain('> “kept words” — [First post](/wiki/posts/one/)');
    expect(out).not.toContain('Lost claim');
    expect(out).not.toContain('lost words');
    expect(out).toContain('chart and rel');
  });

  it('shows only the claims and quotes of a post page', async () => {
    const wiki = await loadWiki();
    for (const doc of wiki.docs.values()) {
      if (doc.kind !== 'posts') continue;
      const out = await renderWikiDoc(wiki, doc);
      expect(out.match(/<h2>[^<]*<\/h2>/g), doc.slug).toEqual(['<h2>Claims</h2>']);
      expect(out, doc.slug).toContain('<blockquote>');
      expect(out, doc.slug).not.toContain('<strong>Summary.</strong>');
    }
  }, 30_000);

  it('does not pass script from a quoted post through to the page', async () => {
    const wiki = await loadWiki();
    const doc = { id: 'posts/x', kind: 'posts' as const, slug: 'x', title: 'x', data: {}, body: '## Claims\n- x\n  > "<img src=x onerror=alert(1)>"\n\n<script>alert(1)</script>' };
    const out = await renderWikiDoc(wiki, doc);
    expect(out).not.toMatch(/onerror|<script/);
  });
});
