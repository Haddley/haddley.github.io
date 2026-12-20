'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { matchesQuery, wikiHref, type WikiNode } from '@/lib/wiki-graph';
import { useWikiGraph } from './useWikiGraph';
import styles from './wiki.module.css';

const FOLDERS = [
  { type: 'topic', name: 'Topics' },
  { type: 'post', name: 'Posts' },
] as const;

/** The list of wiki pages, as folders, with a filter. */
export default function WikiExplorer({ currentId }: { currentId: string }) {
  const { data, failed } = useWikiGraph();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({ topic: currentId.startsWith('topics/'), post: currentId.startsWith('posts/') });
  const [expanded, setExpanded] = useState(false);   // on a narrow screen the list starts closed
  const listRef = useRef<HTMLDivElement>(null);

  // Bring the current page into view inside the list, without moving the page itself
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (list && current) list.scrollTop = current.offsetTop - list.clientHeight / 2;
  }, [data]);

  const pages = (type: WikiNode['type']) => (data?.nodes ?? [])
    .filter(n => n.type === type && matchesQuery(n, query))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <nav className={styles.explorer} aria-label="Wiki pages">
      <Link href="/wiki/" className={styles.button}>Graph view</Link>
      <button type="button" className={`${styles.button} ${styles.narrowOnly}`} aria-expanded={expanded} onClick={() => setExpanded(e => !e)}>
        {expanded ? 'Hide pages' : 'All pages'}
      </button>
      <div className={expanded ? styles.explorerBody : `${styles.explorerBody} ${styles.collapsed}`}>
        <input type="search" className={styles.search} placeholder="Search files…" aria-label="Search wiki pages" value={query} onChange={e => setQuery(e.target.value)} />
        {failed && <p>The list could not be loaded.</p>}
        <div ref={listRef} className={styles.tree}>
          {FOLDERS.map(folder => {
            const found = pages(folder.type);
            const isOpen = query ? true : open[folder.type];
            return (
              <div key={folder.type}>
                <button type="button" className={styles.folder} aria-expanded={isOpen} onClick={() => setOpen(o => ({ ...o, [folder.type]: !o[folder.type] }))}>
                  {isOpen ? '▾' : '▸'} {folder.name} <span>{data ? found.length : ''}</span>
                </button>
                {isOpen && (
                  <ul>
                    {found.map(n => (
                      <li key={n.id}>
                        <Link href={wikiHref(n.id)!} prefetch={false} aria-current={n.id === currentId ? 'page' : undefined}>{n.title}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
