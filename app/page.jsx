import Home from '@/components/Home/Home';
import { getChannelStats, getPlaylists } from '@/lib/youtube';

export default async function HomePage() {
  const [playlists, channel] = await Promise.all([getPlaylists(), getChannelStats()]);
  const seen = new Set();
  const all = playlists
    .flatMap((p) => p.videos)
    .filter((v) => !seen.has(v.id) && seen.add(v.id))
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  return <Home latest={all.slice(0, 6)} channel={channel} collectionCount={playlists.length} />;
}
