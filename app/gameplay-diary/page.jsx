import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faYoutube } from '@fortawesome/free-brands-svg-icons';
import GameCard from '@/components/GameCard/GameCard';
import PageHeader from '@/components/PageHeader/PageHeader';
import { CHANNEL_URL, getPlaylists } from '@/lib/youtube';
import styles from './page.module.css';

export const metadata = {
  title: 'Gameplay Diary',
  description: 'Indie game gameplay videos from Miu Plays – every game played, with honest takes and no fluff.',
  alternates: { canonical: '/gameplay-diary' },
};

export default async function GameplayDiaryPage() {
  // The "Indie Games Worldwide" playlist, fetched from YouTube at build time (newest first).
  const playlists = await getPlaylists();
  const indie = playlists.find((p) => /indie games worldwide/i.test(p.title));
  const videos = indie?.videos ?? [];
  const more = indie?.url ?? `${CHANNEL_URL}/videos`;

  return (
    <div className="page">
      <div className="container">
        <PageHeader eyebrow="All games" title="Gameplay Diary">
          Every game I&apos;ve played, captured, or looked at. Honest takes, no fluff.
        </PageHeader>

        <div className={styles.grid}>
          {videos.map((game, i) => (
            <GameCard key={game.id} game={game} priority={i < 3} index={i} />
          ))}
        </div>

        <div className={styles.more}>
          <p>That&apos;s the latest. Watch the rest on YouTube.</p>
          <a href={more} target="_blank" rel="noopener noreferrer" className="btn">
            <FontAwesomeIcon icon={faYoutube} /> Watch all on YouTube
          </a>
        </div>
      </div>
    </div>
  );
}
