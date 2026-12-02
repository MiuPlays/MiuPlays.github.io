import {
  AdditiveBlending,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  DoubleSide,
  Euler,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from 'three';

export const PINK = 0xff2e93;
export const ORANGE = 0xff7a2f;
export const YELLOW = 0xffc233;
export const PURPLE = 0x8a3ffc;
export const CYAN = 0x27e6d3;

/* ───────────────── Sun: gradient disc with cut stripes ───────────────── */
export function makeSun() {
  const g = new Group();
  const disc = new Mesh(
    new CircleGeometry(1, 96),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `
        varying vec2 vUv;
        void main(){
          float y = vUv.y;
          vec3 top = vec3(1.0, 0.86, 0.25);
          vec3 mid = vec3(1.0, 0.45, 0.18);
          vec3 bot = vec3(1.0, 0.18, 0.58);
          vec3 col = y > 0.5 ? mix(mid, top, (y-0.5)*2.0) : mix(bot, mid, y*2.0);
          // horizontal slits that get thicker toward the bottom
          float band = fract(y * 16.0);
          float cut = smoothstep(0.0, 0.05, band - (1.0 - y) * 0.5 * step(y, 0.58));
          float keep = y > 0.58 ? 1.0 : cut;
          gl_FragColor = vec4(col, keep);
        }`,
    }),
  );
  g.add(disc);

  const glow = new Mesh(
    new CircleGeometry(1.9, 64),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `
        varying vec2 vUv;
        void main(){
          float d = distance(vUv, vec2(0.5)) * 2.0;
          float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.4) * 0.55;
          gl_FragColor = vec4(1.0, 0.4, 0.3, a);
        }`,
    }),
  );
  glow.position.z = -0.1;
  g.add(glow);
  return g;
}

/* ───────────────── Ground: neon grid fading into the horizon ───────────────── */
export function makeGround() {
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTravel: { value: 0 } },
    vertexShader: `
      varying vec3 vWorld;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      varying vec3 vWorld;
      uniform float uTravel;
      void main(){
        vec2 c = vec2(vWorld.x, vWorld.z + uTravel) / 1.6;
        vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c);
        float line = 1.0 - min(min(g.x, g.y), 1.0);
        float dist = length(vWorld.xz - vec2(0.0, 8.0));
        float near = 1.0 - smoothstep(20.0, 140.0, dist);
        vec3 base = vec3(0.07, 0.015, 0.14);
        vec3 neon = vec3(0.78, 0.26, 0.56);
        vec3 col = mix(base, neon, line * 0.35);
        float a = mix(0.0, mix(0.96, 1.0, line), smoothstep(260.0, 40.0, dist));
        a = max(a, line * 0.07 * near);
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
      }`,
  });
  const ground = new Mesh(new PlaneGeometry(700, 700), mat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -300);
  return { mesh: ground, material: mat };
}

/* ───────────────── Palm trees (silhouettes) ───────────────── */
function frondGeometry(length = 3.4, droop = 1.25, width = 0.5, seg = 10) {
  const pos = [];
  const idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const x = t * length;
    const y = -droop * t * t;
    const w = Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)), 0.7) * width;
    pos.push(x, y, -w, x, y, w);
    if (i < seg) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

export function makePalms(list) {
  const group = new Group();
  const mat = new MeshBasicMaterial({ color: 0x14041f, side: DoubleSide });
  const fronds = new InstancedMesh(frondGeometry(), mat, list.length * 9);
  const m = new Matrix4();
  const q = new Quaternion();
  const e = new Euler();
  const p = new Vector3();
  const s = new Vector3();
  let n = 0;

  list.forEach(({ x, z, h, lean }) => {
    const curve = new CatmullRomCurve3([
      new Vector3(x, 0, z),
      new Vector3(x + lean * 0.3, h * 0.4, z),
      new Vector3(x + lean * 0.8, h * 0.75, z),
      new Vector3(x + lean, h, z),
    ]);
    group.add(new Mesh(new TubeGeometry(curve, 14, 0.17, 6, false), mat));
    const top = curve.getPoint(1);
    for (let i = 0; i < 9; i++) {
      e.set(0, (i / 9) * Math.PI * 2 + x, 0);
      q.setFromEuler(e);
      const sc = 0.85 + ((i * 37 + Math.abs(x) * 13) % 10) / 40;
      s.set(sc, sc * (0.9 + (i % 3) * 0.12), sc);
      p.copy(top);
      m.compose(p, q, s);
      fronds.setMatrixAt(n++, m);
    }
  });
  fronds.instanceMatrix.needsUpdate = true;
  group.add(fronds);
  return group;
}

export { Color };
