'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEFAULT_FILTER, filterGraph, timelineOrder, wikiHref, type WikiFilter, type WikiGraphData } from '@/lib/wiki-graph';
import GraphCanvas, { DEFAULT_SETTINGS, NODE_COLOURS, type GraphSettings } from './GraphCanvas';
import { useWikiGraph } from './useWikiGraph';
import styles from './wiki.module.css';

const EMPTY: WikiGraphData = { nodes: [], links: [] };
const TIMELAPSE_MS = 12000;

const SLIDERS: { group: 'Display' | 'Forces'; key: keyof Omit<GraphSettings, 'arrows'>; label: string; min: number; max: number; step: number }[] = [
  { group: 'Display', key: 'textFade', label: 'Text fade threshold', min: 0.2, max: 3, step: 0.1 },
  { group: 'Display', key: 'nodeSize', label: 'Node size', min: 0.4, max: 2.5, step: 0.1 },
  { group: 'Display', key: 'linkThickness', label: 'Link thickness', min: 0.3, max: 3, step: 0.1 },
  { group: 'Forces', key: 'centerForce', label: 'Centre force', min: 0.01, max: 0.3, step: 0.01 },
  { group: 'Forces', key: 'repelForce', label: 'Repel force', min: 10, max: 400, step: 10 },
  { group: 'Forces', key: 'linkForce', label: 'Link force', min: 0, max: 1, step: 0.05 },
  { group: 'Forces', key: 'linkDistance', label: 'Link distance', min: 10, max: 200, step: 5 },
];

export default function WikiGraphView() {
  const router = useRouter();
  const { data, failed } = useWikiGraph();
  const [filter, setFilter] = useState<WikiFilter>(DEFAULT_FILTER);
  const [settings, setSettings] = useState<GraphSettings>(DEFAULT_SETTINGS);
  const [category, setCategory] = useState('');
  const [panel, setPanel] = useState(false);
  const [fitSignal, setFitSignal] = useState(0);
  const [playing, setPlaying] = useState(false);             // the time-lapse
  const [shown, setShown] = useState<number | null>(null);   // nodes revealed by it so far

  // ?q=tag opens the graph already searched
  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get('q');
    if (query) setFilter(f => ({ ...f, query }));
  }, []);

  const filtered = useMemo(() => (data ? filterGraph(data, filter) : EMPTY), [data, filter]);
  const order = useMemo(() => timelineOrder(filtered), [filtered]);
  // The time-lapse keeps the whole layout and camera still and only reveals nodes, so the scale does not jump
  const revealed = useMemo(() => (shown === null ? undefined : new Set(order.slice(0, shown))), [order, shown]);
  const counts = useMemo(() => (revealed
    ? { nodes: revealed.size, links: filtered.links.filter(l => revealed.has(l.source) && revealed.has(l.target)).length }
    : { nodes: filtered.nodes.length, links: filtered.links.length }), [filtered, revealed]);

  // Plays the whole time-lapse in TIMELAPSE_MS, following the screen's own frames so that it runs evenly
  useEffect(() => {
    if (!playing) { setShown(null); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const count = Math.floor((order.length * (now - start)) / TIMELAPSE_MS);
      if (count >= order.length) { setPlaying(false); return; }
      setShown(Math.max(0, count));
      frame = requestAnimationFrame(tick);
    };
    setShown(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, order]);

  const categories = useMemo(() => [...new Set((data?.nodes ?? []).map(n => n.category).filter((c): c is string => !!c))].sort(), [data]);

  const open = (id: string) => {
    const href = wikiHref(id);
    if (href) router.push(href);
    else setFilter(f => ({ ...f, query: id.replace('tags/', '') }));   // a tag searches for itself
  };

  const toggle = (key: 'topics' | 'tags' | 'orphans', label: string, colour?: string) => (
    <label className={styles.check}>
      <input type="checkbox" checked={filter[key]} onChange={e => setFilter(f => ({ ...f, [key]: e.target.checked }))} />
      {colour && <span className={styles.dot} style={{ background: colour }} />}
      {label}
    </label>
  );

  return (
    <div className={styles.graphPage}>
      <h1 className={styles.srOnly}>Wiki graph</h1>
      {data && <GraphCanvas graph={filtered} revealed={revealed} settings={settings} category={category || undefined} fitSignal={fitSignal} onOpen={open} />}
      {!data && <p className={styles.graphMessage}>{failed ? 'The graph could not be loaded. Try reloading the page.' : 'Loading the wiki…'}</p>}

      <div className={styles.graphBar}>
        <input
          type="search"
          className={styles.search}
          placeholder="Search files…"
          aria-label="Search the graph"
          value={filter.query}
          onChange={e => setFilter(f => ({ ...f, query: e.target.value }))}
        />
        <button type="button" className={styles.button} aria-expanded={panel} onClick={() => setPanel(p => !p)}>Settings</button>
        <button type="button" className={styles.button} onClick={() => setFitSignal(n => n + 1)}>Fit</button>
        <button type="button" className={styles.button} onClick={() => setPlaying(p => !p)}>{playing ? 'Stop' : 'Animate'}</button>
      </div>

      {panel && (
        <div className={styles.panel}>
          <fieldset>
            <legend>Filters</legend>
            <span className={styles.check}><span className={styles.dot} style={{ background: NODE_COLOURS.post }} />Posts</span>
            {toggle('topics', 'Topics', NODE_COLOURS.topic)}
            {toggle('tags', 'Tags', NODE_COLOURS.tag)}
            {toggle('orphans', 'Orphans')}
          </fieldset>
          <fieldset>
            <legend>Groups</legend>
            <label className={styles.field}>
              Highlight a category
              <select value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">None</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </fieldset>
          {(['Display', 'Forces'] as const).map(group => (
            <fieldset key={group}>
              <legend>{group}</legend>
              {group === 'Display' && (
                <label className={styles.check}>
                  <input type="checkbox" checked={settings.arrows} onChange={e => setSettings(s => ({ ...s, arrows: e.target.checked }))} />
                  Arrows
                </label>
              )}
              {SLIDERS.filter(s => s.group === group).map(s => (
                <label key={s.key} className={styles.field}>
                  {s.label}
                  <input type="range" min={s.min} max={s.max} step={s.step} value={settings[s.key]} onChange={e => setSettings(v => ({ ...v, [s.key]: Number(e.target.value) }))} />
                </label>
              ))}
            </fieldset>
          ))}
          <button type="button" className={styles.button} onClick={() => { setSettings(DEFAULT_SETTINGS); setFilter(DEFAULT_FILTER); setCategory(''); setFitSignal(n => n + 1); }}>
            Restore defaults
          </button>
        </div>
      )}

      <p className={styles.status} aria-live="polite">{data ? `${counts.nodes} nodes, ${counts.links} links` : ''}</p>
    </div>
  );
}
