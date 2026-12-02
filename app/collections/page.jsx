import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import GameCard from '@/components/GameCard/GameCard';
import PageHeader from '@/components/PageHeader/PageHeader';
import { CHANNEL_URL, getPlaylists } from '@/lib/youtube';
import styles from './page.module.css';

export const metadata = {
  title: 'Collections',
  description: 'Miu Plays YouTube playlists: Indie Games Worldwide, Sri Lankan Games, Mobile Games and Repuls.io.',
  alternates: { canonical: '/collections' },
};

const PER_LIST = 6;

export default async function CollectionsPage() {
  const playlists = await getPlaylists(); // live from YouTube at build time

  return (
    <div className="page">
      <div className="container">
        <PageHeader eyebrow="Playlists" title="Collections">
          My YouTube playlists, always up to date. Pick a collection and start watching.
        </PageHeader>

        {playlists.length === 0 ? (
          <div className="panel" style={{ color: 'var(--muted)' }}>
            Couldn&apos;t load the playlists right now. You can find them on{' '}
            <a href={`${CHANNEL_URL}/playlists`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--yellow)' }}>
              YouTube
            </a>
            .
          </div>
        ) : (
          playlists.map((list) => (
            <section key={list.id} className={styles.collection} id={list.id}>
              <div className={styles.head}>
                <h2 className="display">{list.title}</h2>
                <a href={list.url} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  Watch playlist <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                </a>
              </div>
              <div className={styles.grid}>
                {list.videos.slice(0, PER_LIST).map((v, i) => (
                  <GameCard key={v.id} game={v} index={i} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
