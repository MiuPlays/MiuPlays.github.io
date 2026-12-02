'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { sceneState } from '@/lib/sceneState';
import { lenisStore } from '@/lib/lenisStore';

gsap.registerPlugin(ScrollTrigger);

const VEIL_INNER = 0.9; // how dark the backdrop is on inner pages
const VEIL_MAX = 0.92; // ...and on the home page once you leave the hero

/**
 * Lenis smooth scrolling driven by GSAP's ticker (one shared rAF loop for Lenis,
 * ScrollTrigger and the Three.js backdrop). Also drives the dark "veil" that fades
 * the 3D backdrop out so it never fights with content.
 */
export default function SmoothScroll({ children }) {
  const pathname = usePathname();
  const lenisRef = useRef(null);
  const isHome = pathname === '/';
  const homeRef = useRef(isHome);

  const applyVeil = (scroll) => {
    const home = homeRef.current;
    const veil = home
      ? Math.min(1, scroll / (window.innerHeight * 0.8)) * VEIL_MAX
      : VEIL_INNER;
    document.documentElement.style.setProperty('--veil', veil.toFixed(3));
    sceneState.home = home;
    sceneState.hidden = home && veil >= VEIL_MAX - 0.01;
  };

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduce, anchors: true });
    lenisRef.current = lenis;
    lenisStore.current = lenis;

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      sceneState.scrollY = e.scroll;
      sceneState.progress = e.limit > 0 ? e.scroll / e.limit : 0;
      sceneState.velocity = e.velocity;
      applyVeil(e.scroll);
    });

    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      lenisStore.current = null;
    };
  }, []);

  // New route: back to top, re-measure, reset veil.
  useEffect(() => {
    homeRef.current = isHome;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    sceneState.scrollY = 0;
    applyVeil(0);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname, isHome]);

  return children;
}
