'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { filterGraph, neighbourhood, wikiHref, DEFAULT_FILTER } from '@/lib/wiki-graph';
import GraphCanvas, { DEFAULT_SETTINGS } from './GraphCanvas';
import { useWikiGraph } from './useWikiGraph';
import styles from './wiki.module.css';

const SETTINGS = { ...DEFAULT_SETTINGS, textFade: 0.9, arrows: true, repelForce: 160, linkDistance: 60 };

/** The graph around one page, like Obsidian's local graph. */
export default function LocalGraph({ currentId }: { currentId: string }) {
  const router = useRouter();
  const { data } = useWikiGraph();
  const [depth, setDepth] = useState(1);
  const [tags, setTags] = useState(false);

  const graph = useMemo(
    () => (data ? neighbourhood(filterGraph(data, { ...DEFAULT_FILTER, tags }), currentId, depth) : { nodes: [], links: [] }),
    [data, currentId, depth, tags]);

  return (
    <div>
      <h2 className={styles.sideHeading}>Local graph</h2>
      <div className={styles.localGraph}>
        {data && (
          <GraphCanvas
            compact
            graph={graph}
            settings={SETTINGS}
            currentId={currentId}
            onOpen={id => {
              const href = wikiHref(id);
              router.push(href ?? `/wiki/?q=${encodeURIComponent(id.replace('tags/', ''))}`);
            }}
          />
        )}
      </div>
      <label className={styles.field}>
        Depth {depth}
        <input type="range" min={1} max={3} step={1} value={depth} onChange={e => setDepth(Number(e.target.value))} />
      </label>
      <label className={styles.check}>
        <input type="checkbox" checked={tags} onChange={e => setTags(e.target.checked)} />
        Tags
      </label>
    </div>
  );
}
