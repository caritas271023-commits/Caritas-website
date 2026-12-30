import * as THREE from 'three';

/**
 * Our plant in real 3D. It was built in Blender from the drone photos; light and colours are already in the pictures,
 * so the browser only has to draw them. Made by blender/plant3d/web_*.py -> public/plant3d.
 */
const DIR = '/plant3d/';

type Head = {
  q0: number[];
  q1: number[];
  pages: number;
  parts: number;
  /** half size and centre height of every tree picture */
  half: [number, number][];
  cols: number;
  rows: number;
  /** sky colours from the horizon up */
  sky: number[][];
  haze: number[];
  /** camera flight: position, look-at point, lens (mm) */
  path: number[][];
  a: Record<string, [number, number, string]>;
};

const HAZE = /* glsl */ `
  uniform vec3 uHaze;
  vec3 haze(vec3 c, float d) { return mix(c, uHaze, 1.0 - exp(-max(d - 240.0, 0.0) / 1900.0)); }`;

const inflate = async (url: string, signal: AbortSignal) => {
  const r = await fetch(url, { signal });
  if (!r.ok || !r.body) throw new Error(`${url} ${r.status}`);
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
};

export type Plant = { set: (t: number) => void; resize: () => void; dispose: () => void };

export async function createPlant(canvas: HTMLCanvasElement, signal: AbortSignal): Promise<Plant> {
  const small = window.innerWidth < 800;
  const loader = new THREE.TextureLoader();
  const tex = async (name: string) => {
    const t = await loader.loadAsync(`${DIR}${name}.webp`);
    t.colorSpace = THREE.NoColorSpace; // colours are finished, show them as they are
    t.flipY = false;
    t.anisotropy = small ? 2 : 8;
    return t;
  };
  const s = small ? '-s' : '';
  const [buf, land, far, trees, ...pages] = await Promise.all([
    inflate(`${DIR}plant.bin`, signal),
    ...[`land${s}`, 'far', 'trees', `page0${s}`, `page1${s}`, `page2${s}`, `page3${s}`].map(tex),
  ] as [Promise<ArrayBuffer>, ...Promise<THREE.Texture>[]]);
  const free: { dispose: () => void }[] = [land, far, trees, ...pages];
  if (signal.aborted) {
    free.forEach((f) => f.dispose());
    throw new DOMException('left the page', 'AbortError');
  }

  const n = new DataView(buf).getUint32(0, true);
  const h: Head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const arr = (k: string) => {
    const [at, len, type] = h.a[k];
    return type === 'uint16' ? new Uint16Array(buf, 4 + n + at, len) : new Uint8Array(buf, 4 + n + at, len);
  };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(new THREE.Color(h.haze[0], h.haze[1], h.haze[2]));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 1, 5000);
  camera.up.set(0, 0, 1);
  const uHaze = { value: new THREE.Vector3().fromArray(h.haze) };

  const box = new THREE.Vector3().fromArray(h.q0);
  const span = new THREE.Vector3().fromArray(h.q1).sub(box);
  const add = (g: THREE.BufferGeometry, m: THREE.Material, order = 0) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    free.push(g, m);
    return mesh;
  };
  const solid = (map: THREE.Texture | null, look: string, attr = '', pass = '') =>
    new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, uHaze, q0: { value: box }, qs: { value: span } },
      vertexShader: `uniform vec3 q0, qs; varying vec2 vUv; varying float vD; ${attr}
        void main() { vUv = uv; ${pass} vec4 p = viewMatrix * vec4(q0 + position * qs, 1.0); vD = length(p.xyz); gl_Position = projectionMatrix * p; }`,
      fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; ${pass ? 'varying vec3 vC;' : ''} ${HAZE}
        void main() { vec3 c; ${look} gl_FragColor = vec4(haze(c, vD), 1.0); }`,
      side: THREE.DoubleSide,
    });
  const quads = (count: number) => {
    const o = new Uint32Array(count * 6);
    for (let i = 0; i < count; i++) o.set([4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3], 6 * i);
    return new THREE.BufferAttribute(o, 1);
  };
  const geo = (p: string, u?: string, i?: string) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr(p), 3, true));
    if (u) g.setAttribute('uv', new THREE.BufferAttribute(arr(u), 2, true));
    if (i) g.setIndex(new THREE.BufferAttribute(arr(i), 1));
    return g;
  };

  // walls, roofs, yards, land
  for (let k = 0; k < h.pages; k++) add(geo(`fp${k}`, `fu${k}`, `fi${k}`), solid(pages[k], 'c = texture2D(map, vUv).rgb;'));
  add(geo('op', 'ou', 'oi'), solid(land, 'c = texture2D(map, vUv).rgb;'), 1);
  // pipes, posts, cars, bricks: one colour per corner
  const parts = geo('pp');
  parts.setAttribute('tone', new THREE.BufferAttribute(arr('pc'), 3, true));
  parts.setIndex(quads(h.parts));
  add(parts, solid(null, 'c = vC;', 'attribute vec3 tone; varying vec3 vC;', 'vC = tone;'));
  // solar panels: dark glass with thin silver lines
  const glass = geo('gp');
  const np = arr('gp').length / 12;
  const guv = new Float32Array(np * 8);
  for (let i = 0; i < np; i++) guv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
  glass.setAttribute('uv', new THREE.BufferAttribute(guv, 2));
  glass.setIndex(quads(np));
  add(
    glass,
    solid(
      null,
      `vec2 w = fwidth(vUv); vec2 g = vUv * vec2(6.0, 12.0); vec2 e = abs(fract(g - 0.5) - 0.5) / max(w * vec2(6.0, 12.0), 1e-4);
       float cell = (1.0 - min(min(e.x, e.y), 1.0)) * clamp(0.06 / max(w.x * 6.0, w.y * 12.0), 0.0, 0.5);
       vec2 b = min(vUv, 1.0 - vUv) / max(w, vec2(1e-4)); float rim = 1.0 - smoothstep(0.4, 1.4, min(b.x, b.y));
       c = mix(vec3(0.165, 0.185, 0.225), vec3(0.50, 0.52, 0.54), max(cell, rim * 0.75));`,
    ),
  );
  // fields far away
  const R = 1700;
  const fg = new THREE.BufferGeometry();
  const ring: number[] = [];
  for (const [a, b, c, d] of [[-R, R, -R, -300], [-R, R, 240, R], [-R, -260, -300, 240], [300, R, -300, 240]]) ring.push(a, c, -0.9, b, c, -0.9, b, d, -0.9, a, d, -0.9);
  fg.setAttribute('position', new THREE.Float32BufferAttribute(ring, 3));
  fg.setIndex(quads(4));
  add(
    fg,
    new THREE.ShaderMaterial({
      uniforms: { map: { value: far }, uHaze },
      vertexShader: `varying vec2 vUv; varying vec3 vP;
        void main() { vUv = vec2(position.x / 3400.0 + 0.5, 0.5 - position.y / 3400.0); vec4 p = viewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vP; ${HAZE} void main() { gl_FragColor = vec4(haze(texture2D(map, vUv).rgb, length(vP)), 1.0); }`,
      side: THREE.DoubleSide,
    }),
    1,
  );
  // sky
  add(
    new THREE.SphereGeometry(3500, 24, 32),
    new THREE.ShaderMaterial({
      uniforms: { sky: { value: h.sky.map((c) => new THREE.Vector3().fromArray(c)) }, uHaze },
      vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }',
      fragmentShader: `uniform vec3 sky[8]; uniform vec3 uHaze; varying vec3 vP;
        void main() { float e = degrees(asin(clamp(normalize(vP).z, -1.0, 1.0))); vec3 c = sky[0];
          c = mix(c, sky[1], smoothstep(0.0, 2.0, e)); c = mix(c, sky[2], smoothstep(2.0, 5.0, e)); c = mix(c, sky[3], smoothstep(5.0, 10.0, e)); c = mix(c, sky[4], smoothstep(10.0, 18.0, e)); c = mix(c, sky[5], smoothstep(18.0, 30.0, e)); c = mix(c, sky[6], smoothstep(30.0, 50.0, e));
          gl_FragColor = vec4(mix(uHaze, c, smoothstep(-1.5, 2.5, e)), 1.0); }`,
      side: THREE.BackSide,
      depthWrite: false,
    }),
    2,
  );
  // trees: flat pictures taken from 12 sides and 3 heights, the nearest ones are mixed
  const tg = new THREE.InstancedBufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  tg.setIndex([0, 1, 2, 0, 2, 3]);
  tg.setAttribute('at', new THREE.InstancedBufferAttribute(arr('tp'), 3, true));
  tg.setAttribute('sz', new THREE.InstancedBufferAttribute(arr('ts'), 3));
  tg.setAttribute('tint', new THREE.InstancedBufferAttribute(arr('tc'), 3));
  tg.instanceCount = arr('tp').length / 3;
  add(
    tg,
    new THREE.ShaderMaterial({
      uniforms: { map: { value: trees }, uHaze, half_: { value: h.half.map(([a, b]) => new THREE.Vector2(a, b)) }, grid: { value: new THREE.Vector2(h.cols, h.rows) } },
      vertexShader: `attribute vec3 at, sz, tint; uniform vec2 half_[5]; uniform vec2 grid;
        varying vec2 vA, vB, vC2, vE; varying vec2 vW; varying vec3 vT; varying float vD;
        vec2 cell(float k, float e, float a, vec2 q) { float i = k * 36.0 + e * 12.0 + mod(a, 12.0); return (vec2(mod(i, grid.x), floor(i / grid.x)) + q) / grid; }
        void main() {
          int kind = int(sz.z + 0.5); vec2 hf = half_[kind]; vec2 s = sz.xy / 80.0;
          vec3 o = vec3(at.xy * 3400.0 - 1700.0, at.z * 80.0 - 20.0 + hf.y * s.y);
          vec3 d = cameraPosition - o; vD = length(d); d /= vD;
          float az = mod(atan(d.y, d.x) / 6.2831853 * 12.0 + 12.0, 12.0), el = degrees(asin(clamp(d.z, -1.0, 1.0)));
          float e = el < 33.0 ? clamp((el - 10.0) / 23.0, 0.0, 1.0) : 1.0 + clamp((el - 33.0) / 27.0, 0.0, 1.0);
          float a0 = floor(az), e0 = min(floor(e), 1.0); vW = vec2(smoothstep(0.25, 0.75, az - a0), smoothstep(0.25, 0.75, e - e0));
          vec2 q = vec2(position.x, -position.y) * 0.484 + 0.5; float k = float(kind);
          vA = cell(k, e0, a0, q); vB = cell(k, e0, a0 + 1.0, q); vC2 = cell(k, e0 + 1.0, a0, q); vE = cell(k, e0 + 1.0, a0 + 1.0, q);
          vec3 r = normalize(vec3(-d.y, d.x, 0.0)), u = cross(d, r); float c = sqrt(max(0.0, 1.0 - d.z * d.z));
          vec3 p = o + r * position.x * hf.x * s.x + u * position.y * hf.x * (s.y * c + s.x * (1.0 - c));
          vT = tint / 127.0; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          vec4 near = projectionMatrix * viewMatrix * vec4(p + d * hf.x * s.x * 0.7, 1.0); gl_Position.z = near.z / near.w * gl_Position.w; }`,
      fragmentShader: `uniform sampler2D map; varying vec2 vA, vB, vC2, vE; varying vec2 vW; varying vec3 vT; varying float vD; ${HAZE}
        void main() { vec4 c = mix(mix(texture2D(map, vA), texture2D(map, vB), vW.x), mix(texture2D(map, vC2), texture2D(map, vE), vW.x), vW.y);
          float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.08) + 0.5, 0.0, 1.0); if (a < 0.05) discard; gl_FragColor = vec4(haze(c.rgb * vT, vD), a); }`,
      side: THREE.DoubleSide,
      alphaToCoverage: true,
    }),
  );
  trees.generateMipmaps = true;

  let now = 0;
  let queued = 0;
  const look = new THREE.Vector3();
  const draw = () => {
    queued = 0;
    const f = Math.min(0.99999, Math.max(0, now)) * (h.path.length - 1);
    const i = Math.floor(f);
    const v = h.path[i].map((a, j) => a + (h.path[i + 1][j] - a) * (f - i));
    camera.position.set(v[0], v[1], v[2]);
    look.set(v[3], v[4], v[5]);
    // the long side of the screen always shows the same angle as in Blender
    const half = 18 / v[6];
    camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(camera.aspect >= 1 ? Math.max(half / camera.aspect, 0.33) : half * 1.08));
    camera.updateProjectionMatrix();
    camera.lookAt(look);
    renderer.render(scene, camera);
  };
  const ask = () => {
    queued ||= requestAnimationFrame(draw);
  };
  const resize = () => {
    const w = canvas.clientWidth;
    const hh = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5));
    renderer.setSize(w, hh, false);
    camera.aspect = w / Math.max(1, hh);
    ask();
  };
  const back = () => ask();
  canvas.addEventListener('webglcontextrestored', back);
  resize();
  return {
    set: (t) => {
      if (t === now) return;
      now = t;
      ask();
    },
    resize,
    dispose: () => {
      cancelAnimationFrame(queued);
      canvas.removeEventListener('webglcontextrestored', back);
      free.forEach((f) => f.dispose());
      renderer.dispose();
    },
  };
}
