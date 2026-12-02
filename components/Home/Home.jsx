'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCircleCheck, faEye, faGem, faHandshake, faLayerGroup, faUsers, faVideo } from '@fortawesome/free-solid-svg-icons';
import GameCard from '@/components/GameCard/GameCard';
import styles from './Home.module.css';

gsap.registerPlugin(ScrollTrigger);

const YT = 'https://www.youtube.com/@MiuPlayGames';


const principleIcons = [faCircleCheck, faGem, faHandshake];
const principles = [
  { n: '01', title: 'Honest play', text: 'No scripts, no hype. I play through games the same way I would if no one was watching.' },
  { n: '02', title: 'Indie focus', text: "Big games have enough coverage. I'm here for the ones that need more eyes on them." },
  { n: '03', title: 'Developer support', text: 'Every video is a small signal boost for the people who made the game.' },
];

export default function Home({ latest = [], channel, collectionCount = 0 }) {
  const stats = [
    { value: channel.videos, label: 'Videos', icon: faVideo },
    { value: channel.subscribers, label: 'Subscribers', icon: faUsers },
    { value: channel.views, label: 'Views', icon: faEye },
    { value: collectionCount, label: 'Collections', icon: faLayerGroup },
  ];
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    const q = (s) => gsap.utils.toArray(s, el);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // hero copy lifts away as you scroll down
      gsap.to(`.${styles.heroInner}`, {
        y: -60,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: `.${styles.hero}`, start: 'top top', end: '80% top', scrub: true },
      });

      // grouped reveals: children rise in one after another
      q('[data-stagger]').forEach((group) =>
        gsap.from(group.children, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.1,
          scrollTrigger: { trigger: group, start: 'top 88%', once: true },
        }),
      );

      q('[data-reveal]').forEach((node) =>
        gsap.from(node, {
          y: 32,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: node, start: 'top 90%', once: true },
        }),
      );

      q('[data-count]').forEach((node) => {
        const o = { v: 0 };
        gsap.to(o, {
          v: Number(node.dataset.count),
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => (node.textContent = Math.round(o.v).toLocaleString("en-US")),
          scrollTrigger: { trigger: node, start: 'top 92%', once: true },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={root}>
      {/* ───── Hero ───── */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
                      <span className={`${styles.tag} ${styles.rise} ${styles.aTag}`} style={{ '--d': '0.1s' }}>
              <i /> Independent gaming
            </span>
            <h1 className={`display ${styles.title} ${styles.aTitle}`} aria-label="Miu Plays">
              <span className={styles.line}>
                <span style={{ '--d': '0.25s' }}>Miu</span>
              </span>
              <span className={`${styles.line} ${styles.yellow}`}>
                <span style={{ '--d': '0.4s' }}>Plays</span>
              </span>
            </h1>
            <p className={`lead ${styles.rise} ${styles.aLead}`} style={{ '--d': '0.7s' }}>
              Just me playing games I enjoy. Honest gameplay from someone who actually cares about games.
            </p>
            <div className={`btn-row ${styles.rise} ${styles.aBtns}`} style={{ '--d': '0.85s' }}>
              <a href={YT} target="_blank" rel="noopener noreferrer" className="btn">
                ▶ Watch on YouTube
              </a>
              <Link href="/gameplay-diary" className="btn-ghost">
                Gameplay Diary
              </Link>
            </div>
          <div data-hero-portrait
            className={`${styles.portrait} ${styles.rise}`} style={{ '--d': '0.5s' }}>
            <div className={styles.tilt}>
              <Image src="/miuplays.png" alt="Miu, the creator of Miu Plays" width={520} height={520} priority sizes="(max-width: 900px) 60vw, 460px" />
            </div>
          </div>
        </div>
      </section>

      {/* ───── Latest games ───── */}
      <section className="section">
        <div className="container">
          <div className={styles.head} data-reveal>
            <div>
              <span className="eyebrow">Gameplay Diary</span>
              <h2 className="display h2">Latest videos</h2>
            </div>
            <Link href="/gameplay-diary" className={styles.more}>
              All games <FontAwesomeIcon icon={faArrowRight} />
            </Link>
          </div>
          <div className={styles.grid}>
            {latest.map((g, i) => (
              <GameCard key={g.id} game={g} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ───── Principles ───── */}
      <section className="section">
        <div className="container">
          <div data-reveal style={{ marginBottom: 36 }}>
            <span className="eyebrow">What I do</span>
            <h2 className="display h2">
              I play indie games and <span className="grad-text">share them honestly</span>
            </h2>
          </div>
          <div className={styles.principles} data-stagger>
            {principles.map((p, i) => (
              <article key={p.n} className="panel">
                <div className={styles.pHead}>
                  <span className={styles.num}>{p.n}</span>
                  <span className={styles.icon}>
                    <FontAwesomeIcon icon={principleIcons[i]} />
                  </span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Stats ───── */}
      <section className="section">
        <div className="container">
          <div className={styles.stats} data-stagger>
            {stats.map((s) => (
              <div key={s.label} className={styles.stat}>
                <span className={styles.icon}>
                  <FontAwesomeIcon icon={s.icon} />
                </span>
                <b className="display grad-text" data-count={s.value}>
                  {s.value.toLocaleString("en-US")}
                </b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── CTA ───── */}
      <section className="section">
        <div className="container">
          <div className={styles.cta} data-reveal>
            <div>
              <h2 className="display h2">Made a game? Let me play it.</h2>
              <p>No pitch decks needed. Just tell me about your game.</p>
            </div>
            <div className="btn-row">
              <Link href="/submit-game" className={styles.ctaBtn}>
                Submit your game
              </Link>
              <a href={YT} target="_blank" rel="noopener noreferrer" className={styles.ctaGhost}>
                ▶ YouTube
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
