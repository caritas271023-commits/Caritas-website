import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Activity, RotateCcw } from 'lucide-react';

interface GloveVariant {
  id: string;
  label: string;
  color: string;
  roughness: number;
  sheenColor: string;
}

const GLOVE_VARIANTS: GloveVariant[] = [
  {
    id: 'surgical-powdered',
    label: 'Surgical Latex (Powdered)',
    color: '#eddcb9',
    roughness: 0.28,
    sheenColor: '#fffbeb',
  },
  {
    id: 'surgical-pf',
    label: 'Surgical Latex (Powder-Free)',
    color: '#e5ece9',
    roughness: 0.24,
    sheenColor: '#ffffff',
  },
  {
    id: 'exam-latex',
    label: 'Examination Gloves',
    color: '#f3ebd8',
    roughness: 0.30,
    sheenColor: '#ffffff',
  },
];

export function Glove3DCanvas({ compact = false }: { compact?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeVariant, setActiveVariant] = useState<GloveVariant>(GLOVE_VARIANTS[0]);
  const [stretchActive, setStretchActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unsupported, setUnsupported] = useState(false);

  const materialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const stretchRef = useRef(false);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const gloveGroupRef = useRef<THREE.Group | null>(null);
  const basePositionsRef = useRef<Float32Array | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    stretchRef.current = stretchActive;
  }, [stretchActive]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.color.set(activeVariant.color);
      materialRef.current.roughness = activeVariant.roughness;
      materialRef.current.sheenColor.set(activeVariant.sheenColor);
    }
  }, [activeVariant]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();

    // Slightly elevated 3/4 front camera looking directly at upright glove
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(1.3, 0.25, 5.25);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // WebGL unavailable: keep the rest of the page working
      setLoading(false);
      setUnsupported(true);
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    // Directional studio lighting for crisp 3D depth & edge definition against light canvas
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    keyLight.position.set(3.2, 4.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x0d6e52, 0.85);
    rimLight.position.set(-3.8, 2.2, -3.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xcbd5e1, 0.5);
    fillLight.position.set(-2.5, -1.5, 2.5);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.enableZoom = false;
    // Keep glove upright while allowing smooth 360 horizontal inspection
    controls.minPolarAngle = Math.PI * 0.36;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.85;
    controlsRef.current = controls;

    const gloveGroup = new THREE.Group();
    scene.add(gloveGroup);
    gloveGroupRef.current = gloveGroup;

    // Soft studio floor shadow under upright cuff
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.22)');
      grad.addColorStop(0.55, 'rgba(13, 110, 82, 0.06)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.58;
    scene.add(shadowPlane);

    const loader = new GLTFLoader();
    loader.load(
      '/models/surgical-glove.glb',
      (gltf) => {
        const model = gltf.scene;
        // NOTE: glTF exported from Blender is ALREADY Y-up (upright)!
        // Give just a subtle 12-deg showcase yaw so thumb + 4 fingers read immediately
        model.rotation.y = 0.22;

        const physMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(activeVariant.color),
          roughness: activeVariant.roughness,
          metalness: 0.02,
          clearcoat: 0.22,
          clearcoatRoughness: 0.34,
          sheen: 0.55,
          sheenRoughness: 0.4,
          sheenColor: new THREE.Color(activeVariant.sheenColor),
        });
        materialRef.current = physMat;

        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.material = physMat;
            meshRef.current = m;
            const posAttr = m.geometry.attributes.position;
            if (posAttr) {
              basePositionsRef.current = new Float32Array(posAttr.array as Float32Array);
            }
          }
        });

        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        model.scale.setScalar(2.45 / maxDim);

        const centeredBox = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        centeredBox.getCenter(center);
        model.position.sub(center);

        gloveGroup.add(model);
        setLoading(false);
      },
      undefined,
      () => setLoading(false)
    );

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (gloveGroupRef.current) {
        gloveGroupRef.current.position.y = Math.sin(t * 1.3) * 0.045;

        if (meshRef.current && basePositionsRef.current) {
          const posAttr = meshRef.current.geometry.attributes.position;
          const base = basePositionsRef.current;
          if (stretchRef.current) {
            const wave = Math.sin(t * 3.0) * 0.5 + 0.5;
            const arr = posAttr.array as Float32Array;
            for (let i = 0; i < arr.length; i += 3) {
              const bx = base[i];
              const by = base[i + 1];
              const bz = base[i + 2];
              // In glTF space, Y is vertical (+Y fingertips)
              const stretchFactor = 1.0 + wave * 0.11 * Math.max(0, (by + 1.5) / 3.2);
              const radialFactor = 1.0 - wave * 0.035;
              arr[i] = bx * radialFactor;
              arr[i + 1] = by * stretchFactor;
              arr[i + 2] = bz * radialFactor;
            }
            posAttr.needsUpdate = true;
            meshRef.current.geometry.computeVertexNormals();
          } else {
            const arr = posAttr.array as Float32Array;
            let changed = false;
            for (let i = 0; i < arr.length; i++) {
              const diff = base[i] - arr[i];
              if (Math.abs(diff) > 0.0005) {
                arr[i] += diff * 0.15;
                changed = true;
              }
            }
            if (changed) {
              posAttr.needsUpdate = true;
              meshRef.current.geometry.computeVertexNormals();
            }
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      pmremGenerator.dispose();
      envTexture.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleReset = () => {
    setStretchActive(false);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(1.3, 0.25, 5.25);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative">
      {/* Soft clinical contrast studio backdrop so cream & white latex gloves stand out sharply */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-ink/10 bg-gradient-to-b from-slate-100 via-brand-50/60 to-slate-100 ${
          compact ? 'h-[19.375rem]' : 'h-[24.375rem] sm:h-[28.125rem]'
        }`}
      >
        <div
          ref={containerRef}
          className="h-full w-full cursor-grab active:cursor-grabbing"
        />
        {unsupported && (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-xs font-medium text-slate-500">
            3D preview is not supported in this browser.
          </div>
        )}
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-slate-500">
            Loading 3D Glove Model...
          </div>
        )}
        <div className="pointer-events-none absolute left-4 top-3.5 rounded-full bg-white/85 px-3 py-1 text-[0.6875rem] font-semibold text-slate-600 shadow-2xs backdrop-blur-sm">
          {activeVariant.label} &bull; Drag to Rotate 360°
        </div>
      </div>

      {/* Clean Pill Dock */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {GLOVE_VARIANTS.map((v) => {
          const selected = v.id === activeVariant.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setActiveVariant(v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                selected
                  ? 'bg-ink text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                style={{ backgroundColor: v.color }}
              />
              {v.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setStretchActive((s) => !s)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
            stretchActive
              ? 'bg-brand-600 text-white'
              : 'border border-brand-200 bg-brand-50 text-brand-600 hover:bg-brand-100'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          Elasticity Test
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:text-slate-900"
          title="Reset 3D View"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
