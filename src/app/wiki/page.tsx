import type { Metadata } from 'next';
import WikiGraphView from '@/components/wiki/WikiGraphView';

export const metadata: Metadata = {
  title: 'Wiki | Neil Haddley',
  description: 'The wiki behind this blog as a graph: how the posts, topics and tags connect.',
  alternates: { canonical: 'https://haddley.github.io/wiki/' },
};

export default function WikiPage() {
  return <WikiGraphView />;
}
