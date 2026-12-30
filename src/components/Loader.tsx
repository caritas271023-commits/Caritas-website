import { useEffect, useRef, type CSSProperties } from 'react';
import gsap from 'gsap';

/** Total time the intro loader stays on screen (ms). */
export const LOADER_DURATION = 4300;

const appStart = performance.now();

/** Seconds left before the loader finishes — page intro animations wait this long. */
export function loaderRemaining() {
  return Math.max(0, (LOADER_DURATION - (performance.now() - appStart)) / 1000);
}

/** canvas is this many tiles wide, so the swollen drop and its halo fit */
const SPAN = 2;

const VERT = 'attribute vec2 a; varying vec2 p; void main(){ p = a * float(SPAN); gl_Position = vec4(a, 0., 1.); }';
const FRAG = `
precision highp float;
varying vec2 p;                 // 1.0 = half a tile
uniform sampler2D glove;
uniform float size, liq, time, rot, zoom, show, alpha, halo, haloA, px;
float box(vec2 q, float h, float r){ q = abs(q) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec4 tex(vec2 u){
  vec2 t = vec2(u.x / (0.76 * 0.4345), -u.y / 0.76) * .5 + .5;
  vec4 g = texture2D(glove, t, -.5);
  return t.x < 0. || t.y < 0. || t.x > 1. || t.y > 1. ? vec4(0.) : g;
}
void main(){
  float an = atan(p.y, p.x);
  float wob = liq * .035 * (sin(an * 2. + time * 3.1) + sin(an * 3. - time * 2.3));
  float d = box(p, size, size * mix(.54, 1., liq)) + wob * size;
  float inside = 1. - smoothstep(-px, px, d);
  vec2 u = p / size;
  float edge = smoothstep(.55, 0., -d / size);           // 1 at the rim, 0 in the middle
  // refraction: the rim squeezes the picture, the body ripples it
  vec2 v = u * (1. - liq * .55 * edge * edge);
  v += liq * .10 * vec2(sin(u.y * 3.2 + time * 2.4), cos(u.x * 2.8 - time * 2.1));
  float c = cos(rot), s = sin(rot);
  v = mat2(c, -s, s, c) * v / zoom;
  vec2 ca = u * liq * edge * .035;                       // a little colour split at the rim
  vec4 g = tex(v); float gr = tex(v + ca).a, gb = tex(v - ca).a;
  vec3 col = mix(vec3(.051, .478, .298), vec3(.078, .604, .369), smoothstep(-1., 1., u.y) * liq);
  col = mix(col, g.rgb / max(g.a, .001), g.a * show);
  col.r += (gr - g.a) * .35 * show; col.b += (gb - g.a) * .45 * show;
  // glass: bright rim, top highlight, bounce light from below
  float rim = smoothstep(.16, 0., -d / size);
  col += liq * (rim * rim * .65
    + .75 * smoothstep(1., 0., length((u - vec2(-.34, .62)) / vec2(.42, .20)))
    + vec3(.25, .5, .38) * smoothstep(1., 0., length((u - vec2(.3, -.82)) / vec2(.6, .24))));
  float a = inside * alpha;
  float h = (1. - smoothstep(-px, px, box(p, halo, halo * .54))) * haloA * (1. - a);
  gl_FragColor = vec4(min(col, 1.) * a + vec3(.078, .604, .369) * h, a + h);
}`;

/** Draws the glove drop on the GPU; returns null when WebGL is not available. */
function createDrop(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERT.replace('SPAN', String(SPAN))],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const img = new Image();
  img.onload = () => {
    // the graphics card also gets smaller copies, so the small glove has smooth edges; they need sizes like 512 and 1024
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  };
  img.src = '/renders/glove-single.webp';

  const px = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = canvas.height = px;
  gl.viewport(0, 0, px, px);
  const state = { size: 0.1, liq: 1, time: 0, rot: -0.45, zoom: 1.7, show: 0, alpha: 0, halo: 1, haloA: 0, px: (1.5 * SPAN) / px };
  const loc = Object.keys(state).map((k) => [k as keyof typeof state, gl.getUniformLocation(prog, k)] as const);
  const draw = () => {
    for (const [k, l] of loc) gl.uniform1f(l, state[k]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  return { state, draw };
}

/**
 * Intro: a dot swells into a liquid-glass drop with our glove refracted inside, settles into a clean tile,
 * slides aside to uncover the company name, then a window opens from the centre onto the site.
 * Everything that moves is either one small WebGL canvas or a plain transform, so it stays smooth.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const total = LOADER_DURATION / 1000;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const drop = createDrop(canvas);
    let raf = 0;

    const ctx = gsap.context(() => {
      if (!drop) gsap.set('.ld-fallback', { opacity: 1 });
      if (still || !drop) {
        gsap.set('.ld-lockup', { '--shift': 0 });
        if (drop) Object.assign(drop.state, { size: 1, liq: 0, rot: 0, zoom: 1, show: 1, alpha: 1 });
        gsap.to(ref.current, { opacity: 0, duration: 0.4, delay: total - 0.4, onUpdate: drop?.draw, onStart: drop?.draw, onComplete: onDone });
        // the texture arrives a moment later
        gsap.delayedCall(0.3, () => drop?.draw());
        return;
      }

      const s = drop.state;
      const w = window.innerWidth < 640 ? 0.28 : 0.13;
      gsap.set('.ld-name', { xPercent: -108 });

      const tl = gsap
        .timeline({ paused: true, onComplete: onDone })
        .to(s, { time: 2.1, duration: 2.1, ease: 'none', onUpdate: drop.draw }, 0)
        // dot -> liquid drop
        .to(s, { alpha: 1, duration: 0.25 }, 0.05)
        .to(s, { size: 1.5, duration: 0.8, ease: 'back.out(1.6)' }, 0.3)
        .to(s, { show: 1, duration: 0.3 }, 0.4)
        .to(s, { rot: 0.14, zoom: 1.35, duration: 1.15, ease: 'sine.inOut' }, 0.35)
        // drop -> clean tile
        .to(s, { size: 1, liq: 0, rot: 0, zoom: 1, duration: 0.6, ease: 'power3.inOut' }, 1.5)
        .set(s, { haloA: 0.35 }, 1.95)
        .to(s, { halo: 1.75, haloA: 0, duration: 0.6, ease: 'power2.out', onUpdate: drop.draw }, 1.95)
        // tile slides aside, name comes out from behind it
        .to('.ld-lockup', { '--shift': 0, duration: 0.75, ease: 'expo.inOut' }, 2.1)
        .to('.ld-name', { xPercent: 0, duration: 0.75, ease: 'expo.inOut', stagger: 0.05 }, 2.12)
        .to('.ld-lockup', { opacity: 0, duration: 0.25, ease: 'power1.in' }, total - 1.15)
        // four shutters pull back: small window first, then the whole site
        .to('.ld-x', { scaleX: 1 - w, duration: 0.3, ease: 'power3.out' }, total - 0.9)
        .to('.ld-y', { scaleY: 0.8, duration: 0.3, ease: 'power3.out' }, total - 0.9)
        .to('.ld-x', { scaleX: 0, duration: 0.6, ease: 'expo.inOut' }, total - 0.6)
        .to('.ld-y', { scaleY: 0, duration: 0.6, ease: 'expo.inOut' }, total - 0.6);

      // start once the first heavy render is on screen, and still finish on time
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => {
          tl.timeScale(Math.min(1.35, total / Math.max(loaderRemaining(), 1))).play();
        });
      });
    }, ref);

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [onDone]);

  const shutter = 'absolute bg-ink will-change-transform';
  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      role="status"
      aria-label="Loading Caritas Safety Products"
    >
      <span className={`ld-y ${shutter} inset-x-0 top-0 h-[calc(50%+1px)] origin-top`} />
      <span className={`ld-y ${shutter} inset-x-0 bottom-0 h-[calc(50%+1px)] origin-bottom`} />
      <span className={`ld-x ${shutter} inset-y-0 left-0 w-[calc(50%+1px)] origin-left`} />
      <span className={`ld-x ${shutter} inset-y-0 right-0 w-[calc(50%+1px)] origin-right`} />

      {/* --shift 1 = tile centred on its own, 0 = tile + name centred together */}
      <div
        className="ld-lockup relative flex items-center gap-[calc(var(--tile)*0.2)] will-change-transform"
        style={
          {
            '--tile': 'clamp(5.25rem, 9vw, 8.5rem)',
            '--shift': 1,
            transform: 'translateX(calc((50% - var(--tile) / 2) * var(--shift)))',
          } as CSSProperties
        }
      >
        <div className="relative h-[var(--tile)] w-[var(--tile)] shrink-0">
          <span className="ld-fallback absolute inset-0 rounded-[27%] bg-brand-600 opacity-0" />
          <canvas
            ref={canvasRef}
            aria-hidden
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ width: `calc(var(--tile) * ${SPAN})`, height: `calc(var(--tile) * ${SPAN})` }}
          />
        </div>
        <p className="font-wide text-[calc(var(--tile)*0.36)] font-black uppercase leading-[1.02] tracking-[-0.04em] text-white">
          {['Caritas', 'Safety', 'Products'].map((t) => (
            <span key={t} className="block overflow-hidden pr-[0.08em]">
              <span className="ld-name block will-change-transform">{t}</span>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
