'use client';

import { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  AmbientLight,
  DirectionalLight,
  Group,
  Vector3,
  PerspectiveCamera,
  PointLight,
  Scene,
  WebGLRenderer,
} from 'three';
import { Box3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import gsap from 'gsap';
import { sceneState } from '@/lib/sceneState';
import { CYAN, ORANGE, makeGround, makePalms, makeSun } from './world';
import styles from './SceneCanvas.module.css';

const FOV = 55;
// Kenney (CC0) models scattered around the logo. x/y/z are offsets in units of the logo's radius
// (x right, y up, z toward the viewer); s is the size; motion: 'spin' turns all the way round,
// 'sway' rocks left/right.
const MODEL_BASE = '/models';
const PROPS = [
  { file: 'platformer/star.glb', x: -1.25, y: 1.45, z: 0.8, s: 0.2, motion: 'spin', speed: 0.8 },
  { file: 'platformer/jewel.glb', x: 1.15, y: 1.4, z: 0.3, s: 0.12, motion: 'spin', speed: 1.1 },
  { file: 'platformer/coin-gold.glb', x: 1.3, y: -0.9, z: 0.6, s: 0.24, motion: 'spin', speed: 1.5 },
  { file: 'platformer/bomb.glb', x: -1.5, y: -1.1, z: 0.4, s: 0.13, motion: 'sway' },
  { file: 'platformer/heart.glb', x: 0.5, y: -1.5, z: 1.0, s: 0.12, motion: 'sway' },
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Palms framing the road. Mirrored left/right, different heights.
const PALMS = [
  { x: -19, z: -22, h: 10, lean: 1.2 },
  { x: -12, z: -46, h: 9, lean: -1 },
  { x: 19, z: -24, h: 10.5, lean: -1.2 },
  { x: 12, z: -50, h: 9, lean: 1 },
];

/**
 * A calm sunset backdrop: striped sun, neon grid road, palm silhouettes and one
 * quiet backdrop. Everything drifts slowly; scrolling the hero sinks the sun
 * and speeds up the road, then the CSS veil fades the whole thing out.
 */
export default function SceneCanvas() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.1, 900);

    scene.add(new AmbientLight(0xc9a8ff, 1.0));
    const key = new DirectionalLight(0xffb27a, 2.6);
    key.position.set(-3, 5, 6);
    scene.add(key);
    const rim = new PointLight(CYAN, 60, 24);
    rim.position.set(6, 4, 2);
    scene.add(rim);
    const warm = new PointLight(ORANGE, 40, 24);
    warm.position.set(-6, 2, 3);
    scene.add(warm);

    const sun = makeSun();
    sun.position.set(0, 24, -240);
    sun.scale.setScalar(44);
    sun.renderOrder = 0;
    scene.add(sun);

    const { mesh: ground, material: groundMat } = makeGround();
    ground.renderOrder = 1;
    scene.add(ground);

    const palms = makePalms(PALMS);
    palms.renderOrder = 2;
    scene.add(palms);

    /* ── props, anchored to the portrait slot in the hero DOM ── */
    const rig = new Group();
    rig.visible = false;
    scene.add(rig);
    const gltf = new GLTFLoader();
    const props = PROPS.map((spec, i) => {
      const obj = new Group();
      const holder = new Group();
      holder.add(obj);
      holder.scale.setScalar(0);
      rig.add(holder);
      gltf.load(`${MODEL_BASE}/${spec.file}`, ({ scene: model }) => {
        // lift the textures a little so dark props (the heart, bomb) stay readable on the dark scene
        model.traverse((m) => {
          const mat = m.material;
          if (mat?.map) {
            mat.emissive?.set(0xffffff);
            mat.emissiveMap = mat.map;
            mat.emissiveIntensity = 0.25;
          }
        });
        // centre + normalise every model to ~2 units so `s` means the same thing for all
        const box = new Box3().setFromObject(model);
        const size = box.getSize(new Vector3());
        const centre = box.getCenter(new Vector3());
        model.position.sub(centre);
        const fit = new Group();
        fit.add(model);
        fit.scale.setScalar(2 / Math.max(size.x, size.y, size.z));
        obj.add(fit);
      });
      return { spec, obj, holder, pop: { v: 0 }, phase: i * 1.3 };
    });
    let shown = false;
    const ray = new Vector3();
    const forward = new Vector3();

    // responsive placement
    let lastW = 0;
    const layout = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (w === lastW && Math.abs(h - renderer.domElement.clientHeight) < 150 && lastW) return;
      lastW = w;
      renderer.setSize(w, h, false);
      renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    };

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reduce) window.addEventListener('pointermove', onMove, { passive: true });

    let frame = 0;
    let time = 0;
    let travel = 0;

    function render(dt = 0) {
      time += dt;
      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));

      const sy = sceneState.scrollY;
      const vh = window.innerHeight;
      const heroT = clamp(sy / vh, 0, 1);

      travel += dt * (reduce ? 0 : 3 + clamp(sceneState.velocity, -60, 60) * 0.12);
      groundMat.uniforms.uTravel.value = travel;

      camera.position.set(pointer.x * 0.6, 2.3 + pointer.y * -0.15 + heroT * 0.8, 8);
      camera.lookAt(0, 4.9 - heroT * 0.4, -30);

      sun.position.y = 24 - heroT * 20;

      updateLogo(dt);
      renderer.render(scene, camera);
    }

    function updateLogo(dt) {
      const el = sceneState.home ? document.querySelector('[data-hero-portrait]') : null;
      if (!el) {
        rig.visible = false;
        if (shown) {
          shown = false;
          gsap.killTweensOf(props.map((p) => p.pop));
          props.forEach((p) => (p.pop.v = 0));
        }
        return;
      }
      const r = el.getBoundingClientRect();
      const sy = sceneState.scrollY;
      const vh = window.innerHeight;
      const onScreen = r.bottom > 0 && r.top < vh;
      rig.visible = onScreen;
      if (!shown) {
        shown = true;
        if (reduce) {
          props.forEach((p) => (p.pop.v = 1));
        } else {
          props.forEach((p, i) => gsap.to(p.pop, { v: 1, duration: 0.9, ease: 'back.out(2.4)', delay: 0.6 + i * 0.12 }));
        }
      }
      if (!onScreen) return;

      // anchor the rig to the DOM slot: ray from the camera through the slot's centre, onto z = 0
      camera.updateMatrixWorld();
      ray
        .set(((r.left + r.width / 2) / window.innerWidth) * 2 - 1, -((r.top + r.height / 2) / vh) * 2 + 1, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize();
      const t = -camera.position.z / ray.z;
      rig.position.copy(camera.position).addScaledVector(ray, t);
      rig.quaternion.copy(camera.quaternion);
      const depth = ray.dot(forward.set(0, 0, -1).applyQuaternion(camera.quaternion)) * t; // distance along the view axis
      const radius = (r.width / 2) * ((2 * Math.tan((FOV * Math.PI) / 360) * depth) / vh);
      const fade = 1 - clamp(sy / (vh * 0.8), 0, 1);
      rig.scale.setScalar(Math.max(0.0001, radius * fade));

      // keep every prop on screen: how far (in logo radii) is there room to the right / below?
      const roomX = (window.innerWidth - (r.left + r.width / 2)) / (r.width / 2) - 0.45;
      const roomY = (vh - (r.top + r.height / 2)) / (r.height / 2) - 0.5;
      // never let a prop sink into the ground plane (world y = 0): lowest allowed local y
      const rigScale = Math.max(rig.scale.x, 0.0001);
      props.forEach(({ spec, obj, holder, pop, phase }) => {
        const floor = (0.35 - rig.position.y) / rigScale + spec.s * 1.2;
        // narrow screens: keep props off the title text on the left
        holder.visible = !(window.innerWidth < 700 && spec.x < 0);
        holder.position.set(
          Math.min(spec.x, roomX) + pointer.x * spec.z * 0.18,
          Math.max(spec.y, -roomY, floor) + Math.sin(time * 0.9 + phase) * 0.06 - pointer.y * spec.z * 0.1,
          spec.z,
        );
        holder.scale.setScalar(Math.max(0.0001, spec.s * pop.v));
        if (spec.motion === 'sway') obj.rotation.y = Math.sin(time * 0.8 + phase) * 0.7;
        else obj.rotation.y += dt * spec.speed;
      });
    }

    const tick = (_, deltaMs) => {
      if (sceneState.hidden) return; // fully covered by the veil
      frame++;
      // inner pages: backdrop is mostly a dim glow, so ~12 fps is plenty
      if (!sceneState.home && frame % 5) return;
      render((Math.min(deltaMs, 100) / 1000) * (sceneState.home ? 1 : 5));
    };
    gsap.ticker.add(tick);
    window.addEventListener('resize', layout);
    layout();
    requestAnimationFrame(() => (host.dataset.ready = 'true'));

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => {
        o.geometry?.dispose?.();
        const m = o.material;
        if (m) (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose());
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className={styles.host} aria-hidden="true" />;
}
