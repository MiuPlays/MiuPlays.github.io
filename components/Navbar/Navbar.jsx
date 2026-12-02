'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './Navbar.module.css';

const links = [
  { href: '/', label: 'Home' },
  { href: '/gameplay-diary', label: 'Gameplay Diary' },
  { href: '/collections', label: 'Collections' },
  { href: '/submit-game', label: 'Submit Game' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className={`${styles.navbar} ${solid || open ? styles.solid : ''}`}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.logo} aria-label="Miu Plays home">
          <Image src="/miuplays.png" alt="" width={40} height={40} className={styles.avatar} />
          <span className="display">
            Miu<b>Plays</b>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`${styles.link} ${isActive(l.href) ? styles.active : ''}`}>
              {l.label}
            </Link>
          ))}
        </nav>

        <button
          className={styles.menuBtn}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          <i />
          <i />
        </button>
      </div>

      {open && (
        <nav className={styles.mobile} aria-label="Mobile">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`${styles.mLink} display ${isActive(l.href) ? styles.active : ''}`}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
