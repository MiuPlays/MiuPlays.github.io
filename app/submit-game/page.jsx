'use client';

import { useState } from 'react';
import PageHeader from '@/components/PageHeader/PageHeader';
import styles from './page.module.css';

const EMAIL = 'kasunmiu@gmail.com';
const include = [
  'Game name',
  'A link to your game page or demo (itch.io, Steam, etc.)',
  'A short description of what it is and why it matters to you',
];

export default function SubmitGamePage() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="page">
      <div className="container">
        <PageHeader eyebrow="Reach out" title="Submit your game">
          If you&apos;re an indie developer and you&apos;d like me to check out your game, send me an email. I&apos;m always open to
          discovering something new. No pitch decks needed — just tell me about your game.
        </PageHeader>

        <div className={`panel ${styles.email}`}>
          <div>
            <span>Send your game to</span>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </div>
          <button className="btn" onClick={copyEmail}>
            {copied ? '✓ Copied' : 'Copy email'}
          </button>
        </div>

        <h2 className={`display ${styles.h2}`}>What to include</h2>
        <ol className={styles.list}>
          {include.map((item, i) => (
            <li key={item} className="panel">
              <b className="display grad-text">0{i + 1}</b>
              {item}
            </li>
          ))}
        </ol>

        <p className={styles.note}>
          <strong>Note:</strong> Not all submitted games will be featured. I play games that genuinely interest me, and I want to give
          every featured game the time and attention it deserves. If I&apos;m not able to cover your game, I&apos;ll let you know.
        </p>
      </div>
    </div>
  );
}
