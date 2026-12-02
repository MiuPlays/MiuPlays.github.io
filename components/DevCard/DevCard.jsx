import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';

export default function DevCard({ developer }) {
  const { slug, name, bio, featuredGame } = developer;
  return (
    <article className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h3 className="display" style={{ fontSize: '1.8rem' }}>{name}</h3>
      <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{bio}</p>
      {featuredGame && (
        <p style={{ fontSize: '0.85rem' }}>
          <span className="chip hot">Featured</span> {featuredGame}
        </p>
      )}
      <Link href={`/developer-spotlight/${slug}`} className="btn-ghost" style={{ alignSelf: 'flex-start' }}>
        Read <FontAwesomeIcon icon={faArrowRight} />
      </Link>
    </article>
  );
}
