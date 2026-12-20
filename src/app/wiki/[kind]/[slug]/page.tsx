import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadWiki, renderWikiDoc, type WikiDoc } from '@/lib/wiki';
import { wikiHref, type WikiLink } from '@/lib/wiki-graph';
import WikiExplorer from '@/components/wiki/WikiExplorer';
import LocalGraph from '@/components/wiki/LocalGraph';
import styles from '@/components/wiki/wiki.module.css';

interface Props {
  params: Promise<{ kind: string; slug: string }>;
}

export async function generateStaticParams() {
  const { docs } = await loadWiki();
  return [...docs.values()].map(({ kind, slug }) => ({ kind, slug }));
}

/** Where the page came from: the post it summarises, or the topic page on the blog. */
const sourceUrl = (doc: WikiDoc) => (doc.kind === 'posts' ? `/posts/${doc.slug}/` : `/topics/${doc.slug}/`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind, slug } = await params;
  const doc = (await loadWiki()).docs.get(`${kind}/${slug}`);
  if (!doc) return {};
  return {
    title: `${doc.title} (wiki) | Neil Haddley`,
    alternates: { canonical: `https://haddley.github.io${sourceUrl(doc)}` },
  };
}

export default async function WikiDocumentPage({ params }: Props) {
  const { kind, slug } = await params;
  const wiki = await loadWiki();
  const doc = wiki.docs.get(`${kind}/${slug}`);
  if (!doc) notFound();

  const content = await renderWikiDoc(wiki, doc);
  const titles = new Map(wiki.graph.nodes.map(n => [n.id, n.title]));
  const pageLinks = (match: (l: WikiLink) => string | null) =>
    [...new Set(wiki.graph.links.filter(l => l.kind !== 'tag').map(match).filter((id): id is string => !!id))]
      .sort((a, b) => titles.get(a)!.localeCompare(titles.get(b)!));
  const outgoing = pageLinks(l => (l.source === doc.id ? l.target : null));
  const backlinks = pageLinks(l => (l.target === doc.id ? l.source : null));

  // Only topic pages show their details. A post page is the link to the post, the claims and the quotes.
  const data = doc.kind === 'topics' ? doc.data : {} as Record<string, unknown>;
  const text = (value: unknown) => (value instanceof Date ? value.toISOString().slice(0, 10) : String(value));
  const properties: [string, string][] = ([['Status', data.status], ['Checked', data.checked]] as [string, unknown][])
    .filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, text(v)]);

  const linkList = (heading: string, ids: string[]) => (
    <div>
      <h2 className={styles.sideHeading}>{heading} ({ids.length})</h2>
      <ul className={styles.linkList}>
        {ids.map(id => <li key={id}><Link href={wikiHref(id)!} prefetch={false}>{titles.get(id)}</Link></li>)}
      </ul>
    </div>
  );

  return (
    <div className={styles.docPage}>
      <WikiExplorer currentId={doc.id} />
      <article className={styles.document}>
        <p className={styles.crumbs}><Link href="/wiki/">Wiki</Link> / {doc.kind === 'posts' ? 'Posts' : 'Topics'}</p>
        <h1>{doc.title}</h1>
        <p>
          <Link href={sourceUrl(doc)} className={styles.readLink}>
            {doc.kind === 'posts' ? 'Read the post' : 'Read the topic page'}
          </Link>
        </p>
        <p className={styles.notice}>
          {doc.kind === 'posts'
            ? 'A language model wrote each claim below and chose a sentence from the post to support it. A script checks that the sentence is in the post, but not that it supports the claim. The post is the authority.'
            : 'A language model wrote this page from the posts. A script checks that every quote is in its post, but it does not check the summary or the claims. The posts are the authority.'}
        </p>
        {properties.length > 0 && (
          <dl className={styles.properties}>
            {properties.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
        )}
        <div className={styles.markdown} dangerouslySetInnerHTML={{ __html: content }} />
      </article>
      <aside className={styles.side}>
        <LocalGraph key={doc.id} currentId={doc.id} />
        {linkList('Linked mentions', backlinks)}
        {linkList('Outgoing links', outgoing)}
      </aside>
    </div>
  );
}
