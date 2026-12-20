// The wiki as a graph. No Node imports: the browser uses these functions too.

export type WikiNodeType = 'post' | 'topic' | 'tag';

export interface WikiNode {
  id: string;          // 'posts/<slug>', 'topics/<slug>' or 'tags/<name>'
  type: WikiNodeType;
  title: string;
  date?: string;
  category?: string;
  tags?: string[];
}

export interface WikiLink {
  source: string;
  target: string;
  kind: 'builds-on' | 'topic' | 'tag';
}

export interface WikiGraphData {
  nodes: WikiNode[];
  links: WikiLink[];
}

export interface WikiFilter {
  query: string;
  topics: boolean;
  tags: boolean;
  orphans: boolean;
}

export const DEFAULT_FILTER: WikiFilter = { query: '', topics: true, tags: false, orphans: true };

/** The document page for a node. Tags have no page. */
export function wikiHref(id: string): string | null {
  return id.startsWith('tags/') ? null : `/wiki/${id}/`;
}

/** Keeps the links whose two ends are both among the nodes. */
function within(nodes: WikiNode[], links: WikiLink[]): WikiGraphData {
  const ids = new Set(nodes.map(n => n.id));
  return { nodes, links: links.filter(l => ids.has(l.source) && ids.has(l.target)) };
}

/** Every word of the query must appear in the title, the address, the category or a tag. */
export function matchesQuery(node: WikiNode, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const text = [node.title, node.id, node.category ?? '', ...(node.tags ?? [])].join(' ').toLowerCase();
  return words.every(w => text.includes(w));
}

export function filterGraph(data: WikiGraphData, filter: WikiFilter): WikiGraphData {
  const nodes = data.nodes.filter(n =>
    (filter.topics || n.type !== 'topic') &&
    (filter.tags || n.type !== 'tag') &&
    matchesQuery(n, filter.query));
  const graph = within(nodes, data.links);
  if (filter.orphans) return graph;
  const linked = new Set(graph.links.flatMap(l => [l.source, l.target]));
  return within(graph.nodes.filter(n => linked.has(n.id)), graph.links);
}

/** The node and everything within `depth` links of it, in either direction. */
export function neighbourhood(data: WikiGraphData, id: string, depth: number): WikiGraphData {
  const reached = new Set([id]);
  let edge = [id];
  for (let step = 0; step < depth; step++) {
    const next: string[] = [];
    for (const link of data.links) {
      for (const [from, to] of [[link.source, link.target], [link.target, link.source]]) {
        if (edge.includes(from) && !reached.has(to)) {
          reached.add(to);
          next.push(to);
        }
      }
    }
    edge = next;
  }
  return within(data.nodes.filter(n => reached.has(n.id)), data.links);
}

/**
 * The order the time-lapse adds nodes: posts by date, and each topic or tag just before the first
 * post that links to it.
 */
export function timelineOrder(data: WikiGraphData): string[] {
  const posts = data.nodes.filter(n => n.type === 'post').sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') || a.id.localeCompare(b.id));
  const hubs = new Set(data.nodes.filter(n => n.type !== 'post').map(n => n.id));
  const linkedHubs = new Map<string, string[]>();
  for (const { source, target } of data.links) {
    if (hubs.has(source)) linkedHubs.set(target, [...(linkedHubs.get(target) ?? []), source]);
    if (hubs.has(target)) linkedHubs.set(source, [...(linkedHubs.get(source) ?? []), target]);
  }
  const order = new Set<string>();
  for (const post of posts) {
    for (const hub of linkedHubs.get(post.id) ?? []) order.add(hub);
    order.add(post.id);
  }
  for (const hub of hubs) order.add(hub);
  return [...order];
}
