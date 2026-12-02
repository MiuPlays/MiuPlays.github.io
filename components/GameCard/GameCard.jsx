'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faPlay } from '@fortawesome/free-solid-svg-icons';
import styles from './GameCard.module.css';

const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/**
 * Thumbnail sits on its own, uncropped (exact 16:9) with nothing drawn over it.
 * Title + date on the left, a round play button on the right.
 */
export default function GameCard({ game, priority = false, index = 0 }) {
  const { title, releaseDate, videoUrl } = game;
  // Always the thumbnail YouTube serves for the video.
  const videoId = videoUrl?.match(/(?:youtu\.be\/|v=)([\w-]{11})/)?.[1];
  const thumbnail = videoId ? `https://i.ytimg.com/vi/${videoId}/hq720.jpg` : null;

  return (
    <div className={styles.wrap} style={{ animationDelay: `${(index % 3) * 90}ms` }}>
      <article className={styles.card}>
        <a href={videoUrl} target="_blank" rel="noopener noreferrer" className={styles.thumb} aria-label={`Watch ${title} on YouTube`} tabIndex={-1}>
          {thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnail}
              alt={`${title} thumbnail`}
              width={800}
              height={450}
              loading={priority ? 'eager' : 'lazy'}
              onError={(e) => {
                const el = e.currentTarget;
                if (!el.dataset.fb) {
                  el.dataset.fb = '1';
                  el.src = thumbnail.replace('hq720', 'mqdefault');
                }
              }}
            />
          )}
        </a>
        <div className={styles.body}>
          <div className={styles.text}>
            <h3 className={styles.title}>{title}</h3>
            {releaseDate && (
              <time className={styles.date} dateTime={releaseDate}>
                <FontAwesomeIcon icon={faCalendarDays} />
                {fmt.format(new Date(releaseDate))}
              </time>
            )}
          </div>
          {videoUrl && (
            <a href={videoUrl} target="_blank" rel="noopener noreferrer" className={styles.play} aria-label={`Watch ${title} on YouTube`}>
              <FontAwesomeIcon icon={faPlay} />
            </a>
          )}
        </div>
      </article>
    </div>
  );
}
