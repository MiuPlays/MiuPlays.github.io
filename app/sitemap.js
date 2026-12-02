import { developers } from '@/lib/data';

export const dynamic = 'force-static';

const SITE = 'https://miuplays.github.io';

export default function sitemap() {
  const now = new Date();
  const pages = [
    ['', 1],
    ['/gameplay-diary', 0.9],
    ['/collections', 0.9],
    ['/developer-spotlight', 0.6],
    ['/submit-game', 0.6],
    ['/about', 0.5],
    ...developers.map((d) => [`/developer-spotlight/${d.slug}`, 0.4]),
  ];
  return pages.map(([path, priority]) => ({ url: `${SITE}${path}`, lastModified: now, changeFrequency: 'weekly', priority }));
}
