import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faYoutube } from '@fortawesome/free-brands-svg-icons';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div>
          <div className={`${styles.logo} display`}>
            Miu<b>Plays</b>
          </div>
          <p>Just me playing games I enjoy.</p>
        </div>
        <nav className={styles.links} aria-label="Footer">
          <Link href="/">Home</Link>
          <Link href="/gameplay-diary">Gameplay Diary</Link>
          <Link href="/collections">Collections</Link>
          <Link href="/submit-game">Submit Game</Link>
          <Link href="/about">About</Link>
          <a href="https://www.youtube.com/@MiuPlayGames" target="_blank" rel="noopener noreferrer">
            <FontAwesomeIcon icon={faYoutube} /> YouTube
          </a>
        </nav>
      </div>
      <div className={`container ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} Miu Plays</span>
        <span>Independent gaming content</span>
      </div>
    </footer>
  );
}
