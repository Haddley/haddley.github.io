'use client';

// A force-directed graph on a canvas that behaves like Obsidian's graph view: it keeps moving until it
// settles, nodes can be dragged, the background pans, the wheel and a pinch zoom, and pointing at a node
// lights up its neighbours.
import { useEffect, useRef } from 'react';
import {
  forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY,
  type ForceLink, type ForceManyBody, type ForceX, type ForceY, type Simulation, type SimulationNodeDatum,
} from 'd3-force';
import type { WikiGraphData, WikiNode } from '@/lib/wiki-graph';

export interface GraphSettings {
  textFade: number;       // zoom at which labels start to appear
  nodeSize: number;
  linkThickness: number;
  arrows: boolean;
  centerForce: number;
  repelForce: number;
  linkForce: number;
  linkDistance: number;
}

export const DEFAULT_SETTINGS: GraphSettings = {
  textFade: 1.1, nodeSize: 1, linkThickness: 1, arrows: false,
  centerForce: 0.08, repelForce: 90, linkForce: 0.5, linkDistance: 50,
};

export const NODE_COLOURS = { post: '#5b8fd9', topic: '#c98500', tag: '#199e70' } as const;
const HIGHLIGHT = '#f59e0b';
const BACKGROUND = '#0f1b2d';
const APPEAR_MS = 700;        // how long a node takes to fade and grow in during the time-lapse

type Node = WikiNode & SimulationNodeDatum & { x: number; y: number; degree: number };
type Link = { source: Node; target: Node; kind: string };

interface Props {
  graph: WikiGraphData;
  settings: GraphSettings;
  onOpen: (id: string) => void;
  currentId?: string;            // the page being read, drawn highlighted
  revealed?: Set<string>;        // during the time-lapse, the nodes drawn so far; the layout stays put
  category?: string;             // highlight the posts of one category
  compact?: boolean;             // the small local graph: the wheel scrolls the page unless Ctrl is held
  onHover?: (node: WikiNode | null) => void;
  fitSignal?: number;            // change it to fit the graph to the view again
}

export default function GraphCanvas(props: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  const engine = useRef<ReturnType<typeof createEngine> | null>(null);
  propsRef.current = props;

  useEffect(() => {
    const created = createEngine(wrapRef.current!, canvasRef.current!, propsRef);
    engine.current = created;
    return () => { created.destroy(); engine.current = null; };
  }, []);

  const { graph, settings, currentId, category, fitSignal, revealed } = props;
  useEffect(() => { engine.current?.setGraph(graph); }, [graph]);
  useEffect(() => { engine.current?.setForces(); }, [settings]);
  useEffect(() => { engine.current?.redraw(); }, [currentId, category, revealed]);
  useEffect(() => { engine.current?.refit(); }, [fitSignal]);

  return (
    <div ref={wrapRef} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: BACKGROUND }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Graph of ${graph.nodes.length} wiki pages and tags, with ${graph.links.length} links. The list of pages on any wiki page gives the same content as text.`}
        style={{ display: 'block', width: '100%', height: '100%', touchAction: props.compact ? 'pan-y' : 'none', cursor: 'grab' }}
      />
    </div>
  );
}

function createEngine(wrap: HTMLDivElement, canvas: HTMLCanvasElement, propsRef: React.RefObject<Props>) {
  const context = canvas.getContext('2d')!;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const known = new Map<string, Node>();   // kept so a filtered node returns to where it was
  let nodes: Node[] = [];
  let links: Link[] = [];
  let neighbours = new Map<string, Set<string>>();
  let width = 0, height = 0, ratio = 1;
  const view = { x: 0, y: 0, k: 1 };
  let autoFit = true;                      // until the reader zooms, pans or drags
  let hovered: Node | null = null;
  let lit: Node | null = null;             // the node the highlight is fading around
  let fade = 0;
  let frame = 0;
  let timeline = false;                    // the time-lapse is running
  const born = new Map<string, number>();  // when the time-lapse first showed each node
  let dragged: Node | null = null;
  let panning = false;
  let moved = 0;
  const pointers = new Map<number, { x: number; y: number }>();

  const simulation: Simulation<Node, Link> = forceSimulation<Node, Link>([])
    .force('charge', forceManyBody<Node>().distanceMax(500))
    .force('link', forceLink<Node, Link>([]).id(n => n.id))
    .force('x', forceX<Node>(0))
    .force('y', forceY<Node>(0))
    .force('collide', forceCollide<Node>().radius(n => radius(n) + 2))
    .stop();

  function radius(n: Node) {
    return (3 + Math.sqrt(n.degree) * 1.5) * propsRef.current!.settings.nodeSize;
  }

  function setForces() {
    const s = propsRef.current!.settings;
    (simulation.force('charge') as ForceManyBody<Node>).strength(-s.repelForce);
    (simulation.force('x') as ForceX<Node>).strength(s.centerForce);
    (simulation.force('y') as ForceY<Node>).strength(s.centerForce);
    (simulation.force('link') as ForceLink<Node, Link>).distance(s.linkDistance).strength(s.linkForce);
    heat(0.5);
  }

  /** Restarts the movement. With reduced motion the layout is worked out at once instead. */
  function heat(alpha: number) {
    simulation.alpha(Math.max(simulation.alpha(), alpha));
    if (calm.matches && !dragged) {
      while (simulation.alpha() > simulation.alphaMin()) simulation.tick();
    }
    redraw();
  }

  function setGraph(graph: WikiGraphData) {
    const first = nodes.length === 0;
    const linked = new Map<string, string[]>();
    for (const l of graph.links) {
      linked.set(l.source, [...(linked.get(l.source) ?? []), l.target]);
      linked.set(l.target, [...(linked.get(l.target) ?? []), l.source]);
    }
    nodes = graph.nodes.map((n, i) => {
      let node = known.get(n.id);
      if (!node) {
        // A new node starts beside a neighbour that is already placed, or on a spiral
        const near = (linked.get(n.id) ?? []).map(id => known.get(id)).find(Boolean);
        const angle = i * 2.4, spread = 12 * Math.sqrt(i + 1);
        node = { ...n, degree: 0, x: near ? near.x + Math.cos(angle) * 20 : Math.cos(angle) * spread, y: near ? near.y + Math.sin(angle) * 20 : Math.sin(angle) * spread };
        known.set(n.id, node);
      }
      node.degree = linked.get(n.id)?.length ?? 0;
      return node;
    });
    links = graph.links.map(l => ({ source: known.get(l.source)!, target: known.get(l.target)!, kind: l.kind }));
    neighbours = new Map([...linked].map(([id, ids]) => [id, new Set(ids)]));
    hovered = lit = null;
    fade = 0;
    simulation.nodes(nodes);
    (simulation.force('link') as ForceLink<Node, Link>).links(links);
    setForces();
    if (first && nodes.length) {
      simulation.alpha(1);
      for (let i = 0; i < 60; i++) simulation.tick();   // skip the explosion at the start
    }
    heat(first ? 0.3 : 0.6);
  }

  function fit() {
    if (!nodes.length || !width) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y);
    }
    const pad = propsRef.current!.compact ? 50 : 70;
    view.k = Math.min(propsRef.current!.compact ? 1.6 : 2, Math.max(0.1, Math.min((width - pad) / (maxX - minX || 1), (height - pad) / (maxY - minY || 1))));
    view.x = width / 2 - ((minX + maxX) / 2) * view.k;
    view.y = height / 2 - ((minY + maxY) / 2) * view.k;
  }

  function redraw() {
    if (!frame) frame = requestAnimationFrame(step);
  }

  function step() {
    frame = 0;
    const moving = simulation.alpha() > simulation.alphaMin();
    if (moving) simulation.tick();
    if (autoFit) fit();
    const wanted = hovered ? 1 : 0;
    fade = calm.matches ? wanted : fade + (wanted - fade) * 0.25;
    if (Math.abs(wanted - fade) < 0.02) fade = wanted;
    draw();
    if (moving || fade !== wanted || dragged) redraw();
  }

  function draw() {
    const { settings, currentId, category, compact, revealed } = propsRef.current!;
    const now = performance.now();
    if (revealed) {
      if (!timeline) born.clear();
      for (const id of revealed) if (!born.has(id)) born.set(id, now);
    } else if (timeline) {
      for (const n of nodes) if (!born.has(n.id)) born.set(n.id, now);   // stopped early: fade the rest in
    }
    timeline = !!revealed;
    let appearing = false;
    /** 0 when a node has just been revealed, 1 once it is fully there (eased). */
    const appear = (id: string) => {
      const since = born.get(id);
      if (since === undefined || calm.matches) return 1;
      const t = Math.min(1, (now - since) / APPEAR_MS);
      if (t < 1) appearing = true;
      return 1 - (1 - t) ** 3;
    };
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = BACKGROUND;
    context.fillRect(0, 0, width, height);
    const sx = (n: Node) => n.x * view.k + view.x;
    const sy = (n: Node) => n.y * view.k + view.y;
    const near = lit ? neighbours.get(lit.id) : undefined;
    const isLit = (n: Node) => n === lit || !!near?.has(n.id);
    const scale = Math.min(Math.max(view.k, 0.45), 2);

    for (const { source, target, kind } of links) {
      if (revealed && !(revealed.has(source.id) && revealed.has(target.id))) continue;
      const here = Math.min(appear(source.id), appear(target.id));
      const on = lit !== null && (source === lit || target === lit);
      context.globalAlpha = (on ? 0.4 + 0.6 * fade : 0.4 * (1 - 0.85 * fade)) * here;
      context.strokeStyle = on && fade > 0.3 ? HIGHLIGHT : '#8ea3c4';
      context.lineWidth = settings.linkThickness * Math.min(Math.max(view.k, 0.6), 1.6);
      context.beginPath();
      context.moveTo(sx(source), sy(source));
      context.lineTo(sx(target), sy(target));
      context.stroke();
      if (settings.arrows && kind === 'builds-on') {
        const angle = Math.atan2(sy(target) - sy(source), sx(target) - sx(source));
        const tip = radius(target) * scale + 1;
        const x = sx(target) - Math.cos(angle) * tip, y = sy(target) - Math.sin(angle) * tip;
        context.fillStyle = context.strokeStyle;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x - 7 * Math.cos(angle - 0.45), y - 7 * Math.sin(angle - 0.45));
        context.lineTo(x - 7 * Math.cos(angle + 0.45), y - 7 * Math.sin(angle + 0.45));
        context.fill();
      }
    }

    const labelAlpha = Math.max(0, Math.min(1, (view.k - settings.textFade) / 0.4));
    context.font = '12px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'top';
    for (const n of nodes) {
      if (revealed && !revealed.has(n.id)) continue;
      const here = appear(n.id);
      const x = sx(n), y = sy(n), r = radius(n) * scale * (0.3 + 0.7 * here);
      if (x < -100 || y < -100 || x > width + 100 || y > height + 100) continue;
      const dimmed = category ? n.category !== category : false;
      const strong = n.id === currentId || (!!category && n.category === category);
      context.globalAlpha = (dimmed ? 0.22 : 1) * (isLit(n) ? 1 : 1 - 0.85 * fade) * here;
      context.fillStyle = strong || (n === lit && fade > 0.3) ? HIGHLIGHT : NODE_COLOURS[n.type];
      context.beginPath();
      context.arc(x, y, r, 0, Math.PI * 2);
      context.fill();
      if (n.id === currentId) {
        context.strokeStyle = '#ffffff';
        context.lineWidth = 2;
        context.stroke();
      }

      // Labels fade in as the reader zooms. Hubs, the current page and lit nodes show them sooner.
      let alpha = dimmed ? 0 : labelAlpha;
      if (!category && n.type === 'topic' && view.k > 0.45) alpha = Math.max(alpha, 0.85);
      if (n.id === currentId || (compact && nodes.length <= 14)) alpha = 1;
      alpha *= isLit(n) ? 1 : 1 - fade;
      if (isLit(n)) alpha = Math.max(alpha, fade);
      if (alpha <= 0.02) continue;
      const label = n.title.length > 44 ? `${n.title.slice(0, 42)}…` : n.title;
      context.globalAlpha = alpha * here;
      context.lineWidth = 3;
      context.strokeStyle = BACKGROUND;
      context.strokeText(label, x, y + r + 3);
      context.fillStyle = '#e8f0fb';
      context.fillText(label, x, y + r + 3);
    }
    context.globalAlpha = 1;
    if (appearing) redraw();
  }

  // ---- pointer, wheel and size --------------------------------------------------------------------------

  const local = (event: { clientX: number; clientY: number }) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  function nodeAt(x: number, y: number): Node | null {
    let best: Node | null = null, bestDistance = Infinity;
    const scale = Math.min(Math.max(view.k, 0.45), 2);
    for (const n of nodes) {
      if (propsRef.current!.revealed && !propsRef.current!.revealed.has(n.id)) continue;
      const distance = Math.hypot(n.x * view.k + view.x - x, n.y * view.k + view.y - y);
      if (distance <= radius(n) * scale + 6 && distance < bestDistance) { best = n; bestDistance = distance; }
    }
    return best;
  }

  function hover(node: Node | null) {
    if (node === hovered) return;
    hovered = node;
    if (node) lit = node;
    canvas.style.cursor = node ? 'pointer' : 'grab';
    propsRef.current!.onHover?.(node);
    redraw();
  }

  function zoom(factor: number, x: number, y: number) {
    const k = Math.min(6, Math.max(0.08, view.k * factor));
    view.x = x - ((x - view.x) / view.k) * k;
    view.y = y - ((y - view.y) / view.k) * k;
    view.k = k;
    autoFit = false;
    redraw();
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    const at = local(event);
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, at);
    if (pointers.size === 1) {
      moved = 0;
      dragged = nodeAt(at.x, at.y);
      panning = !dragged;
      if (dragged) hover(dragged);
    } else {
      dragged = null;          // a second finger means pinch
      panning = false;
      moved = Infinity;
    }
  }

  function onPointerMove(event: PointerEvent) {
    const at = local(event);
    const before = pointers.get(event.pointerId);
    if (!before) {
      if (event.pointerType === 'mouse') hover(nodeAt(at.x, at.y));
      return;
    }
    if (pointers.size === 2) {
      const other = [...pointers].find(([id]) => id !== event.pointerId)![1];
      const was = Math.hypot(before.x - other.x, before.y - other.y);
      const is = Math.hypot(at.x - other.x, at.y - other.y);
      if (was > 0) zoom(is / was, (at.x + other.x) / 2, (at.y + other.y) / 2);
    } else {
      moved += Math.hypot(at.x - before.x, at.y - before.y);
      if (moved > 4 && dragged) {
        autoFit = false;
        dragged.fx = (at.x - view.x) / view.k;
        dragged.fy = (at.y - view.y) / view.k;
        simulation.alphaTarget(0.3);
        heat(0.3);
      } else if (moved > 4 && panning) {
        autoFit = false;
        view.x += at.x - before.x;
        view.y += at.y - before.y;
        canvas.style.cursor = 'grabbing';
        redraw();
      }
    }
    pointers.set(event.pointerId, at);
  }

  function onPointerUp(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return;
    const node = dragged;
    if (node) { node.fx = null; node.fy = null; }
    simulation.alphaTarget(0);
    dragged = null;
    panning = false;
    canvas.style.cursor = 'grab';
    if (event.type === 'pointerup' && node && moved <= 4) propsRef.current!.onOpen(node.id);
    if (event.pointerType !== 'mouse') hover(null);
    redraw();
  }

  function onPointerLeave() {
    if (!pointers.size) hover(null);
  }

  function onWheel(event: WheelEvent) {
    if (propsRef.current!.compact && !event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const at = local(event);
    const unit = event.deltaMode === 1 ? 16 : 1;
    zoom(Math.exp(-event.deltaY * unit * (event.ctrlKey ? 0.01 : 0.0015)), at.x, at.y);
  }

  function resize() {
    const next = { width: wrap.clientWidth, height: wrap.clientHeight };
    if (width && !autoFit) {              // keep the middle of the view in the middle
      view.x += (next.width - width) / 2;
      view.y += (next.height - height) / 2;
    }
    width = next.width;
    height = next.height;
    ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    redraw();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(wrap);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  resize();

  // For the browser tests: where a node is on the screen
  (canvas as HTMLCanvasElement & { positionOf?: (id: string) => { x: number; y: number } | null }).positionOf = id => {
    const n = nodes.find(node => node.id === id);
    return n ? { x: n.x * view.k + view.x, y: n.y * view.k + view.y } : null;
  };

  return {
    setGraph,
    setForces,
    redraw,
    refit() { autoFit = true; redraw(); },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('wheel', onWheel);
    },
  };
}
