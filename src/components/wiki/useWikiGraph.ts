'use client';

import { useEffect, useState } from 'react';
import type { WikiGraphData } from '@/lib/wiki-graph';

let request: Promise<WikiGraphData> | null = null;

function fetchGraph(): Promise<WikiGraphData> {
  request ??= fetch('/wiki/graph.json')
    .then(response => {
      if (!response.ok) throw new Error(`graph.json: ${response.status}`);
      return response.json() as Promise<WikiGraphData>;
    })
    .catch(error => {
      request = null;   // try again on the next visit
      throw error;
    });
  return request;
}

/** The whole wiki graph, downloaded once per visit. */
export function useWikiGraph(): { data: WikiGraphData | null; failed: boolean } {
  const [data, setData] = useState<WikiGraphData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    fetchGraph().then(d => { if (live) setData(d); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);
  return { data, failed };
}
