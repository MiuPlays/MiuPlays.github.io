'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// three.js is only downloaded on the client, after the page is idle.
const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function SceneLoader() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (navigator.connection?.saveData || !webglAvailable()) return;
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(() => setEnabled(true), { timeout: 1200 });
      return () => cancelIdleCallback(id);
    }
    const t = setTimeout(() => setEnabled(true), 300);
    return () => clearTimeout(t);
  }, []);

  return enabled ? <SceneCanvas /> : null;
}
