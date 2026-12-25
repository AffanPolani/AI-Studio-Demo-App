import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  RotateCw,
  Sun,
} from 'lucide-react';
import {
  FINISHES,
  SHOWCASE_PRODUCTS,
  type CameraPresetId,
  type FinishId,
  type LightingPresetId,
  type Model3DId,
} from '../data/storefront';
import { buildProductModel, type BuiltProductModel } from '../three/productBuilders';
import { createContactShadowTexture } from '../three/proceduralTextures';

interface StudioViewer3DProps {
  activeModelId: Model3DId;
  activeFinishId: FinishId;
  onSelectModel: (id: Model3DId) => void;
  onSelectFinish: (id: FinishId) => void;
}

const LIGHTING_PRESETS: Record<
  LightingPresetId,
  {
    label: string;
    bgHex: string;
    keyColor: string;
    keyIntensity: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    rimColor: string;
    rimIntensity: number;
    exposure: number;
  }
> = {
  warm: {
    label: 'Warm Studio',
    bgHex: '#0E1014',
    keyColor: '#FFE8C8',
    keyIntensity: 2.6,
    hemiSky: '#B8C6DC',
    hemiGround: '#24201A',
    hemiIntensity: 0.72,
    rimColor: '#98B4D4',
    rimIntensity: 1.35,
    exposure: 1.08,
  },
  gallery: {
    label: 'Neutral Gallery',
    bgHex: '#121418',
    keyColor: '#F5F7FA',
    keyIntensity: 2.45,
    hemiSky: '#DDE2EA',
    hemiGround: '#2A2C32',
    hemiIntensity: 0.9,
    rimColor: '#E8EDF5',
    rimIntensity: 1.15,
    exposure: 1.06,
  },
  rim: {
    label: 'Dramatic Rim',
    bgHex: '#090B0E',
    keyColor: '#FFD6A3',
    keyIntensity: 2.0,
    hemiSky: '#687C9C',
    hemiGround: '#151518',
    hemiIntensity: 0.42,
    rimColor: '#E6B875',
    rimIntensity: 2.15,
    exposure: 1.12,
  },
};

// Module-scope reusable vectors (zero GC in render loop)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _tmpVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function StudioViewer3D({
  activeModelId,
  activeFinishId,
  onSelectModel,
  onSelectFinish,
}: StudioViewer3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explodePct, setExplodePct] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [lightingId, setLightingId] = useState<LightingPresetId>('warm');
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  // Refs synced with React state so Three.js mounts once and never tears down
  const explodeTargetRef = useRef(0);
  const explodeCurrentRef = useRef(0);
  const autoRotateRef = useRef(true);
  const modelIdRef = useRef<Model3DId>(activeModelId);
  const finishIdRef = useRef<FinishId>(activeFinishId);
  const cameraAnimatingRef = useRef(false);
  const sceneApiRef = useRef<{
    swapModel: (id: Model3DId, finishId: FinishId) => void;
    updateFinish: (finishId: FinishId) => void;
    setLighting: (id: LightingPresetId) => void;
    moveCameraPreset: (preset: CameraPresetId) => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Initialize Three.js WebGL stage once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 1024;
    const height = container.clientHeight || 640;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_PRESETS.warm.exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.outline = 'none';
    container.appendChild(canvas);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', handleLost);
    canvas.addEventListener('webglcontextrestored', handleRestored);

    const scene = new THREE.Scene();
    const initialBg = new THREE.Color(LIGHTING_PRESETS.warm.bgHex);
    scene.background = initialBg;
    scene.fog = new THREE.Fog(LIGHTING_PRESETS.warm.bgHex, 8.5, 20);

    // Mandatory Studio IBL reflection via RoomEnvironment on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(2.8, 1.95, 3.85);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 8.2;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.18;
    controls.target.set(0, 1.26, 0);
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 0.9;

    // Cancel scripted camera transition when user interacts manually
    controls.addEventListener('start', () => {
      cameraAnimatingRef.current = false;
    });

    // Balanced 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(
      LIGHTING_PRESETS.warm.hemiSky,
      LIGHTING_PRESETS.warm.hemiGround,
      LIGHTING_PRESETS.warm.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.warm.keyColor,
      LIGHTING_PRESETS.warm.keyIntensity
    );
    keyLight.position.set(4.5, 6.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const sd = 3.2;
    keyLight.shadow.camera.left = -sd;
    keyLight.shadow.camera.right = sd;
    keyLight.shadow.camera.top = sd;
    keyLight.shadow.camera.bottom = -sd;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.warm.rimColor,
      LIGHTING_PRESETS.warm.rimIntensity
    );
    rimLight.position.set(-4.2, 3.8, -4.5);
    scene.add(rimLight);

    // Studio softbox highlights on real GPUs only
    let softboxLeft: THREE.RectAreaLight | null = null;
    let softboxRight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLeft = new THREE.RectAreaLight('#fff7eb', 3.4, 3.2, 4.8);
      softboxLeft.position.set(-4.6, 2.8, 2.2);
      softboxLeft.lookAt(0, 1.2, 0);
      scene.add(softboxLeft);

      softboxRight = new THREE.RectAreaLight('#dce8f8', 2.4, 2.8, 4.2);
      softboxRight.position.set(4.8, 3.4, -1.2);
      softboxRight.lookAt(0, 1.2, 0);
      scene.add(softboxRight);
    }

    // Studio floor + pedestal ring + soft radial contact shadow (offset on Y to prevent Z-fighting)
    const floorGeo = new THREE.CircleGeometry(18, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#13161B',
      roughness: 0.88,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.03;
    floor.receiveShadow = true;
    scene.add(floor);

    const stageDiscGeo = new THREE.CylinderGeometry(2.15, 2.22, 0.03, 64);
    const stageDiscMat = new THREE.MeshStandardMaterial({
      color: '#1A1E25',
      roughness: 0.7,
      metalness: 0.16,
    });
    const stageDisc = new THREE.Mesh(stageDiscGeo, stageDiscMat);
    stageDisc.position.y = -0.015;
    stageDisc.receiveShadow = true;
    scene.add(stageDisc);

    const stageRimGeo = new THREE.RingGeometry(2.12, 2.155, 64);
    const stageRimMat = new THREE.MeshStandardMaterial({
      color: '#D4A85F',
      metalness: 0.85,
      roughness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const stageRim = new THREE.Mesh(stageRimGeo, stageRimMat);
    stageRim.rotation.x = -Math.PI / 2;
    stageRim.position.y = 0.002;
    scene.add(stageRim);

    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.004;
    scene.add(contactShadow);

    // Mount active product model
    let currentModel: BuiltProductModel = buildProductModel(
      modelIdRef.current,
      FINISHES[finishIdRef.current],
      maxAnisotropy,
      isSoftwareGl
    );
    scene.add(currentModel.root);
    camera.position.copy(currentModel.heroCameraPos);
    controls.target.set(0, currentModel.targetCenterY, 0);
    _camGoalPos.copy(currentModel.heroCameraPos);
    _camGoalTarget.set(0, currentModel.targetCenterY, 0);
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced on-demand renderer with software-WebGL fence sync pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function applyExplodePositions(amount: number) {
      for (const part of currentModel.explodables) {
        _tmpVec.copy(part.basePos).addScaledVector(part.offset, amount);
        part.object.position.copy(_tmpVec);
      }
    }

    function stepFrame(now: number): boolean {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) / 1000;
      let needsMoreFrames = false;

      // Damped exploded view
      const prevExplode = explodeCurrentRef.current;
      const targetExplode = explodeTargetRef.current;
      if (Math.abs(prevExplode - targetExplode) > 0.001) {
        explodeCurrentRef.current = isSoftwareGl
          ? targetExplode
          : THREE.MathUtils.damp(prevExplode, targetExplode, 7.5, dt);
        applyExplodePositions(explodeCurrentRef.current);
        if (!isSoftwareGl && Math.abs(explodeCurrentRef.current - targetExplode) > 0.001) {
          needsMoreFrames = true;
        }
      }

      // Smooth damped camera preset transition
      if (cameraAnimatingRef.current) {
        if (isSoftwareGl) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          cameraAnimatingRef.current = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 6, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 6, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 6, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 6, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 6, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 6, dt);

          const distPos = camera.position.distanceTo(_camGoalPos);
          const distTarget = controls.target.distanceTo(_camGoalTarget);
          if (distPos < 0.015 && distTarget < 0.015) {
            cameraAnimatingRef.current = false;
          } else {
            needsMoreFrames = true;
          }
        }
      }

      // Subtle watch hand sweep / rotor motion on GPU
      if (currentModel.updateDynamic) {
        currentModel.updateDynamic(elapsed, isSoftwareGl);
        if (!isSoftwareGl) {
          needsMoreFrames = true;
        }
      }

      controls.autoRotate = !isSoftwareGl && autoRotateRef.current && !cameraAnimatingRef.current;
      if (controls.autoRotate) {
        needsMoreFrames = true;
      }

      controls.update();
      renderer.render(scene, camera);
      return needsMoreFrames;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const keepGoing = stepFrame(now);
        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || keepGoing)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);

    const swapModel = (id: Model3DId, finishId: FinishId) => {
      scene.remove(currentModel.root);
      currentModel.dispose();

      currentModel = buildProductModel(
        id,
        FINISHES[finishId],
        maxAnisotropy,
        isSoftwareGl
      );
      scene.add(currentModel.root);
      applyExplodePositions(explodeTargetRef.current);
      explodeCurrentRef.current = explodeTargetRef.current;

      _camGoalPos.copy(currentModel.heroCameraPos);
      _camGoalTarget.set(0, currentModel.targetCenterY, 0);
      cameraAnimatingRef.current = true;
      requestRender();
    };

    const updateFinish = (finishId: FinishId) => {
      currentModel.applyFinish(FINISHES[finishId], maxAnisotropy);
      requestRender();
    };

    const setLighting = (id: LightingPresetId) => {
      const p = LIGHTING_PRESETS[id];
      scene.background = new THREE.Color(p.bgHex);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.set(p.bgHex);
      }
      hemiLight.color.set(p.hemiSky);
      hemiLight.groundColor.set(p.hemiGround);
      hemiLight.intensity = p.hemiIntensity;
      keyLight.color.set(p.keyColor);
      keyLight.intensity = p.keyIntensity;
      rimLight.color.set(p.rimColor);
      rimLight.intensity = p.rimIntensity;
      renderer.toneMappingExposure = p.exposure;
      requestRender();
    };

    const moveCameraPreset = (preset: CameraPresetId) => {
      _camGoalTarget.set(0, currentModel.targetCenterY, 0);
      if (preset === 'front') _camGoalPos.copy(currentModel.frontCameraPos);
      else if (preset === 'top') _camGoalPos.copy(currentModel.topCameraPos);
      else if (preset === 'detail') _camGoalPos.copy(currentModel.detailCameraPos);
      else _camGoalPos.copy(currentModel.heroCameraPos);
      cameraAnimatingRef.current = true;
      requestRender();
    };

    sceneApiRef.current = {
      swapModel,
      updateFinish,
      setLighting,
      moveCameraPreset,
      requestRender,
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleLost);
      canvas.removeEventListener('webglcontextrestored', handleRestored);
      controls.dispose();
      currentModel.dispose();
      envTarget.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      stageDiscGeo.dispose();
      stageDiscMat.dispose();
      stageRimGeo.dispose();
      stageRimMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      sceneApiRef.current = null;
    };
  }, []);

  // React prop updates -> imperative Three.js scene updates
  useEffect(() => {
    if (modelIdRef.current !== activeModelId) {
      modelIdRef.current = activeModelId;
      sceneApiRef.current?.swapModel(activeModelId, finishIdRef.current);
      setCameraPreset('hero');
    }
  }, [activeModelId]);

  useEffect(() => {
    if (finishIdRef.current !== activeFinishId) {
      finishIdRef.current = activeFinishId;
      sceneApiRef.current?.updateFinish(activeFinishId);
    }
  }, [activeFinishId]);

  useEffect(() => {
    explodeTargetRef.current = explodePct / 100;
    sceneApiRef.current?.requestRender();
  }, [explodePct]);

  useEffect(() => {
    sceneApiRef.current?.setLighting(lightingId);
  }, [lightingId]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    sceneApiRef.current?.requestRender();
  }, [autoRotate]);

  const handleCameraPreset = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    sceneApiRef.current?.moveCameraPreset(preset);
  };

  const activeShowcase =
    SHOWCASE_PRODUCTS.find((p) => p.modelId === activeModelId) ?? SHOWCASE_PRODUCTS[0];
  const finishList = Object.values(FINISHES);

  return (
    <div className="relative w-full h-[calc(100vh-64px)] min-h-[580px] max-h-[820px] bg-[#0E1014] overflow-hidden select-none">
      {/* Dedicated empty mount node for isolated WebGL canvas */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D product stage"
      />

      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0E1014] text-[#F4F4F1] p-6 text-center">
          <div>
            <p className="text-lg font-medium mb-1">3D viewport paused</p>
            <p className="text-sm text-[#9DA3AE]">
              Graphics context was reset. Reload or return shortly to restore inspection.
            </p>
          </div>
        </div>
      )}

      {/* Minimal top-left title overlay (zero side panels covering the model) */}
      <div className="pointer-events-none absolute top-6 left-6 md:left-10 z-10 max-w-sm">
        <p className="text-xs text-[#D4A85F] tracking-wide mb-1.5 font-mono">
          {activeShowcase.modelId === 'headphones'
            ? 'AU-001 · Audio Reference'
            : activeShowcase.modelId === 'watch'
            ? 'HR-004 · Mechanical Horology'
            : 'FR-019 · Botanical Extrait'}
        </p>
        <h1 className="font-serif text-3xl md:text-4xl font-medium text-[#F4F4F1] tracking-tight leading-tight text-balance">
          {activeShowcase.modelId === 'headphones'
            ? 'Aether ANC'
            : activeShowcase.modelId === 'watch'
            ? 'Chrono K-04'
            : 'Nocturne Flacon'}
        </h1>
        <p className="mt-2 text-xs md:text-sm text-[#A5AAB5] leading-relaxed">
          {activeShowcase.tagline}
        </p>
      </div>

      {/* Subtle interaction hint at top-right */}
      <div className="pointer-events-none hidden sm:block absolute top-7 right-6 md:right-10 z-10 text-right">
        <p className="text-xs text-[#8D93A0]">Drag to orbit · Scroll to zoom · H to hide dock</p>
      </div>

      {/* Unified Collapsible Bottom Control Dock (solid rgba surface — no backdrop-filter over WebGL) */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 bottom-5 z-20 w-[min(940px,94vw)] transition-transform duration-300 ease-out ${
          dockOpen ? 'translate-y-0' : 'translate-y-[calc(100%-30px)]'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 h-8 rounded-t-lg bg-[#161920]/95 border border-b-0 border-white/12 text-xs font-medium text-[#D6D9E0] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
          </button>
        </div>

        <div className="rounded-xl bg-[#161920]/95 border border-white/12 px-4 py-3.5 md:px-5 md:py-4 text-[#F4F4F1] shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* 1. Product Switcher */}
            <div className="flex items-center gap-1 bg-black/35 p-1 rounded-lg shrink-0">
              {SHOWCASE_PRODUCTS.map((item) => {
                const label =
                  item.modelId === 'headphones'
                    ? 'Headphones'
                    : item.modelId === 'watch'
                    ? 'Watch'
                    : 'Flacon';
                const active = item.modelId === activeModelId;
                return (
                  <button
                    key={item.modelId}
                    type="button"
                    onClick={() => onSelectModel(item.modelId)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#D4A85F] text-[#0E1014]'
                        : 'text-[#B4B9C4] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* 2. Finish Swatches */}
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-xs text-[#8D93A0] whitespace-nowrap">Finish</span>
              <div className="flex items-center gap-2">
                {finishList.map((finish) => {
                  const active = finish.id === activeFinishId;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      title={finish.name}
                      aria-label={finish.name}
                      onClick={() => onSelectFinish(finish.id)}
                      className={`w-6 h-6 rounded-full transition-transform cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A85F] focus-visible:outline-offset-2 ${
                        active ? 'ring-2 ring-[#D4A85F] ring-offset-2 ring-offset-[#161920] scale-105' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: finish.swatchHex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* 3. Exploded View Slider */}
            <div className="flex items-center gap-3 min-w-[155px] flex-1 max-w-[210px]">
              <label
                htmlFor="explode-range"
                className="text-xs text-[#8D93A0] whitespace-nowrap shrink-0"
              >
                Explode
              </label>
              <input
                id="explode-range"
                type="range"
                min={0}
                max={100}
                value={explodePct}
                onChange={(e) => setExplodePct(Number(e.target.value))}
                className="studio-slider w-full"
              />
              <span className="text-xs font-mono tabular-nums text-[#D6D9E0] w-9 text-right shrink-0">
                {explodePct}%
              </span>
            </div>

            {/* 4. Camera Presets + Lighting + Auto-Rotate */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-0.5 bg-black/35 p-1 rounded-lg">
                {(
                  [
                    ['hero', '3/4'],
                    ['front', 'Front'],
                    ['top', 'Top'],
                    ['detail', 'Macro'],
                  ] as Array<[CameraPresetId, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleCameraPreset(id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === id
                        ? 'bg-white/15 text-white'
                        : 'text-[#9DA3AE] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                title={`Lighting: ${LIGHTING_PRESETS[lightingId].label}`}
                onClick={() =>
                  setLightingId((prev) =>
                    prev === 'warm' ? 'gallery' : prev === 'gallery' ? 'rim' : 'warm'
                  )
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/35 text-xs text-[#D6D9E0] hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sun className="w-3.5 h-3.5 text-[#D4A85F]" />
                <span>{lightingId === 'warm' ? 'Warm' : lightingId === 'gallery' ? 'Gallery' : 'Rim'}</span>
              </button>

              <button
                type="button"
                title={autoRotate ? 'Pause rotation' : 'Auto rotate'}
                aria-label={autoRotate ? 'Pause rotation' : 'Auto rotate'}
                onClick={() => setAutoRotate((prev) => !prev)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  autoRotate
                    ? 'bg-[#D4A85F]/20 text-[#D4A85F]'
                    : 'bg-black/35 text-[#9DA3AE] hover:text-white'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
