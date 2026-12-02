import Image from 'next/image';
import PageHeader from '@/components/PageHeader/PageHeader';
import styles from './page.module.css';

export const metadata = {
  title: 'About',
  description: 'About Miu Plays and Kasun Miu – a Sri Lankan YouTuber playing and sharing indie games honestly.',
  alternates: { canonical: '/about' },
};

const principles = [
  { title: 'Honest play', text: 'No scripts, no hype. I play through games the same way I would if no one was watching.' },
  { title: 'Indie focus', text: "Big games have enough coverage. I'm here for the ones that need more eyes on them." },
  { title: 'Developer support', text: 'Every video is a small signal boost for the people who made the game.' },
];

export default function AboutPage() {
  return (
    <div className="page">
      <div className="container">
        <PageHeader eyebrow="Who is this" title="About" />

        <div className={styles.intro}>
          <Image src="/miuplays.png" alt="Miu, the creator of Miu Plays" width={160} height={160} className={styles.avatar} />
          <div>
            <p className={styles.big}>
              I&apos;m <a href="https://kasunmiu.github.io/" target="_blank" rel="noopener noreferrer" className={`grad-text ${styles.name}`}>
                Kasun Miu
              </a>. I play games I enjoy.
            </p>
            <div className="btn-row" style={{ marginTop: 24 }}>
              <a href="https://www.youtube.com/@MiuPlayGames" target="_blank" rel="noopener noreferrer" className="btn">
                ▶ YouTube channel
              </a>
              <a href="mailto:kasunmiu@gmail.com" className="btn-ghost">
                kasunmiu@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className={styles.grid}>
          {principles.map((p) => (
            <article key={p.title} className="panel">
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
