// Tiny shared mutable state between scroll code (Lenis / GSAP) and the Three.js scene.
// Plain object on purpose: it is read every frame, so no React state / re-renders.
export const sceneState = {
  scrollY: 0, // px
  progress: 0, // 0..1 of whole document
  velocity: 0, // Lenis velocity
  home: true, // is the home page showing?
  hidden: false, // backdrop fully covered by the veil -> skip rendering
};
