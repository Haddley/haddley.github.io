// Reads wiki/ at build time. Only pages about visible posts are published.
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
import { getVisibleBlogPosts } from './posts';
import type { WikiGraphData, WikiLink, WikiNode } from './wiki-graph';

export type WikiKind = 'posts' | 'topics';

export interface WikiDoc {
  id: string;
  kind: WikiKind;
  slug: string;
  title: string;
  data: Record<string, unknown>;
  body: string;
}

export interface Wiki {
  graph: WikiGraphData;
  docs: Map<string, WikiDoc>;
}

const list = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

const slugsIn = (dir: string) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3)).sort() : [];

let cache: Promise<Wiki> | null = null;

export function loadWiki(): Promise<Wiki> {
  // The dev server keeps modules between requests, so read the files again there
  if (!cache || process.env.NODE_ENV !== 'production') cache = readWiki();
  return cache;
}

async function readWiki(): Promise<Wiki> {
  const posts = new Map((await getVisibleBlogPosts()).map(p => [p.slug, p]));
  const docs = new Map<string, WikiDoc>();
  const nodes: WikiNode[] = [];
  const links: WikiLink[] = [];

  const read = (kind: WikiKind, folder: string, slug: string): WikiDoc => {
    const { data, content } = matter(fs.readFileSync(path.join(process.cwd(), 'wiki', folder, `${slug}.md`), 'utf8'));
    const doc = { id: `${kind}/${slug}`, kind, slug, title: String(data.title ?? slug), data, body: content };
    docs.set(doc.id, doc);
    return doc;
  };

  for (const slug of slugsIn(path.join(process.cwd(), 'wiki', 'posts'))) {
    const post = posts.get(slug);
    if (!post) continue;
    const doc = read('posts', 'posts', slug);
    nodes.push({
      id: doc.id,
      type: 'post',
      title: post.title + (doc.data.part && !/\(Part \d+\)/i.test(post.title) ? ` (Part ${doc.data.part})` : ''),
      date: String(post.date).slice(0, 10),
      category: post.categories?.[0],
      tags: list(doc.data.topics),
    });
  }

  for (const slug of slugsIn(path.join(process.cwd(), 'wiki', 'concepts'))) {
    const doc = read('topics', 'concepts', slug);
    nodes.push({ id: doc.id, type: 'topic', title: doc.title });
    for (const post of list(doc.data.posts)) {
      if (docs.has(`posts/${post}`)) links.push({ source: doc.id, target: `posts/${post}`, kind: 'topic' });
    }
  }

  const tags = new Map<string, string[]>();
  for (const doc of docs.values()) {
    if (doc.kind !== 'posts') continue;
    for (const earlier of list(doc.data.builds_on)) {
      if (docs.has(`posts/${earlier}`)) links.push({ source: doc.id, target: `posts/${earlier}`, kind: 'builds-on' });
    }
    for (const tag of new Set(list(doc.data.topics))) tags.set(tag, [...(tags.get(tag) ?? []), doc.id]);
  }
  // A tag used once would only add a dot hanging off one post, so it needs two
  for (const [tag, tagged] of [...tags].sort()) {
    if (tagged.length < 2) continue;
    nodes.push({ id: `tags/${tag}`, type: 'tag', title: `#${tag}` });
    for (const id of tagged) links.push({ source: id, target: `tags/${tag}`, kind: 'tag' });
  }

  return { graph: { nodes, links }, docs };
}

/**
 * Turns a wiki page into Markdown for reading. Topic pages name the post after each quote
 * (> "quote" — slug), which becomes a link to that post's wiki page. Images in quotes become their
 * description, and relative links become plain text, because neither would resolve here.
 */
export function toReadingMarkdown(body: string, titleOf: (slug: string) => string | null): string {
  const lines = body.split('\n');
  const out: string[] = [];
  const quoteOf = (line: string) => line.match(/^(\s*)> "(.+)" — ([a-z0-9-]+)\s*$/);
  for (let i = 0; i < lines.length; i++) {
    // Drop a claim whose only quote comes from a post that is not published
    const next = quoteOf(lines[i + 1] ?? '');
    if (lines[i].startsWith('- ') && next && titleOf(next[3]) === null) continue;
    const quote = quoteOf(lines[i]);
    if (!quote) { out.push(lines[i]); continue; }
    const [, indent, text, slug] = quote;
    const title = titleOf(slug);
    if (title !== null) out.push(`${indent}> “${text}” — [${title.replace(/[[\]]/g, '')}](/wiki/posts/${slug}/)`);
  }
  return out.join('\n')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\((?!\/|https?:|#)[^)]*\)/g, '$1');
}

/** The "## Claims" section of a page: each claim with the sentence quoted for it. */
export function claimsOf(body: string): string {
  const after = body.split(/^## Claims[ \t]*$/m)[1] ?? '';
  return after ? `## Claims\n${after.split(/^## /m)[0].trimEnd()}\n` : '';
}

export async function renderWikiDoc(wiki: Wiki, doc: WikiDoc): Promise<string> {
  const titleOf = (slug: string) => wiki.docs.get(`posts/${slug}`)?.title ?? null;
  // remark-html sanitises by default, so markup quoted from a post cannot run here
  // A post page shows readers only the claims and their quotes. Its summary, "What I did", outcome
  // and caveats are written by a model in the first person and nothing checks them.
  const body = doc.kind === 'posts' ? claimsOf(doc.body) : doc.body;
  return String(await remark().use(html).process(toReadingMarkdown(body, titleOf)));
}
