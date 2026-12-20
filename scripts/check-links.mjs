// Fails the build when a published page links to a post, category, topic or wiki page that the
// static export will not contain. Run on its own with: npm run check-links
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import matter from 'gray-matter';

const SITE = /^https?:\/\/haddley\.github\.io(?=\/|$)/i;
// ](url), ](<url>), href="url" and [label]: url
const LINK = /\]\(\s*<?([^)\s>]+)|\bhref=["']([^"']+)["']|^\s*\[[^\]]+\]:\s*<?([^\s>]+)/g;
const HREF = /\bhref=["']([^"']+)["']/g;

const markdownIn = dir =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort() : [];

function sourceFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    // page-old.tsx is not a route, so Next.js never publishes it
    return entry.name.endsWith('.tsx') && entry.name !== 'page-old.tsx' ? [full] : [];
  });
}

/** Blank out fenced and inline code, keeping line numbers: links shown as code are not links. */
function withoutCode(text) {
  let fence = null;
  return text.split('\n').map(line => {
    const mark = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2].trim()) fence = null;
      return '';
    }
    if (mark) {
      fence = mark[1];
      return '';
    }
    return line.replace(/(`+)[\s\S]*?\1/g, '');
  });
}

/** Category slugs and their aliases, read from the TypeScript source. */
function categorySlugs(root) {
  const file = path.join(root, 'src/lib/categories.ts');
  if (!fs.existsSync(file)) return new Set();
  const source = fs.readFileSync(file, 'utf8');
  const slugs = [...source.matchAll(/\bslug:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  for (const list of source.matchAll(/\baliases:\s*\[([^\]]*)\]/g)) {
    slugs.push(...[...list[1].matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1]));
  }
  return new Set(slugs);
}

export function findBrokenLinks(root) {
  const contentDir = path.join(root, 'content');
  const topicDir = path.join(root, 'wiki/concepts');

  // The same rule as src/lib/posts.ts: the file name is the slug
  const posts = new Map(markdownIn(contentDir).map(file => {
    const { data } = matter(fs.readFileSync(path.join(contentDir, file), 'utf8'));
    const visible = data.visible !== false && data.hidden !== true && data.hidden !== 'true';
    return [file.slice(0, -3), visible];
  }));
  const topics = new Set(markdownIn(topicDir).map(f => f.slice(0, -3)));
  const wikiPosts = new Set(markdownIn(path.join(root, 'wiki/posts')).map(f => f.slice(0, -3)));
  const categories = categorySlugs(root);

  const problem = url => {
    const local = url.replace(SITE, '');
    if (!local.startsWith('/')) return null;
    const [section, first, second, ...rest] = local.split(/[?#]/)[0].split('/').filter(Boolean);
    if (section === 'wiki') {
      // /wiki/ is the graph; /wiki/posts/<slug>/ and /wiki/topics/<slug>/ need a wiki page to exist
      if (!first) return null;
      if (rest.length) return 'no such wiki page';
      if (first === 'topics') return second && topics.has(second) ? null : 'no such wiki page';
      if (first === 'posts') return second && wikiPosts.has(second) && posts.get(second) ? null : 'no such wiki page';
      return first === 'graph.json' ? null : 'no such wiki page';
    }
    if (section === 'topics') {
      return !first || (!second && topics.has(first)) ? null : 'no such topic page';
    }
    if (section !== 'posts' || !first) return null;
    if (first === 'category') {
      return second && !rest.length && categories.has(second) ? null : 'no such category';
    }
    if (second || !posts.has(first)) return 'no such post';
    return posts.get(first) ? null : 'post is hidden';
  };

  const pages = [
    ...markdownIn(contentDir).filter(f => posts.get(f.slice(0, -3))).map(f => path.join(contentDir, f)),
    ...markdownIn(topicDir).map(f => path.join(topicDir, f)),
    ...sourceFiles(path.join(root, 'src')),
  ];

  return pages.flatMap(file => {
    const text = fs.readFileSync(file, 'utf8');
    const isMarkdown = file.endsWith('.md');
    const lines = isMarkdown ? withoutCode(text) : text.split('\n');
    return lines.flatMap((line, i) =>
      [...line.matchAll(isMarkdown ? LINK : HREF)].flatMap(match => {
        const url = match.slice(1).find(Boolean);
        const reason = problem(url);
        return reason ? [{ file: path.relative(root, file), line: i + 1, url, reason }] : [];
      }));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const broken = findBrokenLinks(process.cwd());
  for (const { file, line, url, reason } of broken) console.error(`${file}:${line}  ${url}  (${reason})`);
  if (broken.length) {
    console.error(`\nBroken internal links: ${broken.length}`);
    process.exit(1);
  }
  console.log('Internal links: OK');
}
