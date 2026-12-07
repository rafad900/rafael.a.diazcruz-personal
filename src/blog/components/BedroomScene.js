import React from 'react';
import * as THREE from 'three';
import { Compass, Eye, Footprints, Maximize2, MousePointer2, RotateCcw, Sparkles } from 'lucide-react';

const ROOM_WIDTH = 9;
const ROOM_DEPTH = 7;
const ROOM_HEIGHT = 3.6;

function canvasTexture(base, grain, size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  context.fillStyle = base;
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 5000; index += 1) {
    const alpha = Math.random() * 0.08;
    context.fillStyle = `rgba(${grain},${alpha})`;
    const x = Math.random() * size;
    const y = Math.random() * size;
    context.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function material(color, roughness = 0.65, options = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, ...options });
}

function mesh(geometry, surface, position, rotation = null) {
  const item = new THREE.Mesh(geometry, surface);
  item.position.set(...position);
  if (rotation) item.rotation.set(...rotation);
  item.castShadow = true;
  item.receiveShadow = true;
  return item;
}

function box(scene, size, position, surface, rotation = null) {
  const item = mesh(new THREE.BoxGeometry(...size), surface, position, rotation);
  scene.add(item);
  return item;
}

function addBed(scene, textures) {
  const wood = material('#654331', 0.48, { clearcoat: 0.12 });
  const linen = material('#c8bca9', 0.96);
  const sheet = material('#f0ebe1', 0.88);
  linen.map = textures.fabric;
  linen.map.repeat.set(5, 5);
  sheet.map = textures.fabric;
  sheet.map.repeat.set(6, 6);

  box(scene, [3.35, 0.34, 4.15], [0, 0.42, -1.05], wood);
  box(scene, [3.1, 0.42, 3.72], [0, 0.78, -1.05], material('#b5a992', 0.95));
  box(scene, [3.2, 0.18, 3.78], [0, 1.04, -1.04], sheet);
  box(scene, [3.25, 0.18, 2.5], [0, 1.17, -0.38], linen);
  box(scene, [3.5, 1.55, 0.18], [0, 1.5, -3.05], material('#9f8870', 0.78));
  [-0.85, 0.85].forEach((x) => {
    const pillow = box(scene, [1.35, 0.22, 0.72], [x, 1.34, -2.34], sheet, [-0.08, 0, 0]);
    pillow.geometry.translate(0, 0.05, 0);
  });
  box(scene, [0.22, 0.8, 3.65], [-1.66, 0.8, -1.08], wood);
  box(scene, [0.22, 0.8, 3.65], [1.66, 0.8, -1.08], wood);
}

function addPlant(scene) {
  const pot = mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.48, 32),
    material('#b36f4d', 0.9),
    [3.52, 0.24, -2.55],
  );
  scene.add(pot);
  const stemMaterial = material('#355c3f', 0.78);
  const leafMaterial = material('#4c7b50', 0.72);
  for (let index = 0; index < 9; index += 1) {
    const angle = (index / 9) * Math.PI * 2;
    const stem = mesh(
      new THREE.CylinderGeometry(0.015, 0.02, 0.9, 8),
      stemMaterial,
      [3.52, 0.82, -2.55],
      [Math.sin(angle) * 0.35, 0, Math.cos(angle) * 0.35],
    );
    scene.add(stem);
    const leaf = mesh(new THREE.SphereGeometry(0.28, 20, 12), leafMaterial, [
      3.52 + Math.sin(angle) * 0.28,
      1.08 + (index % 3) * 0.12,
      -2.55 + Math.cos(angle) * 0.28,
    ]);
    leaf.scale.set(0.55, 1.35, 0.24);
    leaf.rotation.y = angle;
    scene.add(leaf);
  }
}

function addRoom(scene) {
  const woodTexture = canvasTexture('#84644a', '55,35,20');
  woodTexture.repeat.set(7, 5);
  const fabric = canvasTexture('#d9d1c3', '100,88,72', 128);
  const plaster = canvasTexture('#d8d1c5', '70,65,56', 128);
  const rugTexture = canvasTexture('#4f5d54', '20,30,24');
  rugTexture.repeat.set(4, 3);
  const textures = { wood: woodTexture, fabric, plaster, rug: rugTexture };

  const floorMaterial = material('#785b45', 0.36, { clearcoat: 0.12, clearcoatRoughness: 0.55 });
  floorMaterial.map = woodTexture;
  const wallMaterial = material('#d5cfc3', 0.88);
  wallMaterial.map = plaster;
  const ceilingMaterial = material('#e1ddd3', 0.94);

  box(scene, [ROOM_WIDTH, 0.12, ROOM_DEPTH], [0, -0.06, 0], floorMaterial);
  box(scene, [ROOM_WIDTH, ROOM_HEIGHT, 0.12], [0, ROOM_HEIGHT / 2, -ROOM_DEPTH / 2], wallMaterial);
  box(scene, [0.12, ROOM_HEIGHT, ROOM_DEPTH], [-ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0], wallMaterial);
  box(scene, [0.12, ROOM_HEIGHT, ROOM_DEPTH], [ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0], wallMaterial);
  box(scene, [ROOM_WIDTH, 0.1, ROOM_DEPTH], [0, ROOM_HEIGHT, 0], ceilingMaterial);

  const rug = material('#4c5d53', 0.98);
  rug.map = rugTexture;
  box(scene, [4.5, 0.025, 4.7], [0, 0.02, 0.6], rug);
  addBed(scene, textures);

  const nightstand = material('#654331', 0.46, { clearcoat: 0.1 });
  [-2.45, 2.45].forEach((x) => {
    box(scene, [0.9, 0.72, 0.72], [x, 0.38, -2.55], nightstand);
    box(scene, [0.72, 0.08, 0.62], [x, 0.79, -2.55], material('#25231f', 0.62));
    box(scene, [0.08, 0.78, 0.08], [x, 1.19, -2.55], material('#8f7a58', 0.3, { metalness: 0.75 }));
    const lampShade = mesh(
      new THREE.CylinderGeometry(0.33, 0.22, 0.48, 40, 1, true),
      material('#d8b879', 0.58, {
        side: THREE.DoubleSide,
        transmission: 0.1,
        emissive: '#7a4819',
        emissiveIntensity: 0.12,
      }),
      [x, 1.55, -2.55],
    );
    scene.add(lampShade);
  });

  const windowGlass = material('#a9cfda', 0.08, {
    transmission: 0.82,
    transparent: true,
    opacity: 0.32,
    thickness: 0.04,
    ior: 1.45,
  });
  box(scene, [2.7, 1.85, 0.04], [2.8, 2.05, -3.43], windowGlass);
  const windowFrame = material('#3c3933', 0.4, { metalness: 0.45 });
  [-1.37, 0, 1.37].forEach((offset) =>
    box(scene, [0.08, 1.95, 0.1], [2.8 + offset, 2.05, -3.36], windowFrame),
  );
  [-0.94, 0, 0.94].forEach((offset) =>
    box(scene, [2.82, 0.08, 0.1], [2.8, 2.05 + offset, -3.36], windowFrame),
  );
  [-1.35, 1.35].forEach((offset) => {
    const curtain = box(scene, [0.48, 2.55, 0.12], [2.8 + offset, 2.02, -3.28], material('#8e6f63', 0.92));
    curtain.geometry.translate(0.05 * Math.sin(offset), 0, 0);
  });

  const wardrobe = material('#4a3427', 0.56, { clearcoat: 0.08 });
  box(scene, [1.45, 2.65, 0.82], [-3.6, 1.33, -2.85], wardrobe);
  box(scene, [0.025, 2.35, 0.86], [-3.6, 1.38, -2.83], material('#2c201a', 0.58));
  box(scene, [0.04, 0.35, 0.06], [-3.42, 1.38, -2.38], material('#c0a16b', 0.25, { metalness: 0.88 }));

  box(scene, [1.65, 0.12, 0.42], [0, 2.48, -3.36], material('#3f2f25', 0.7));
  box(scene, [1.05, 0.8, 0.08], [0, 2.72, -3.31], material('#b96f4d', 0.84));
  box(scene, [0.74, 0.54, 0.04], [0, 2.72, -3.25], material('#273f43', 0.45, { metalness: 0.08 }));
  addPlant(scene);

  const lightPanel = material('#fff6dc', 0.3, { emissive: '#ffddb0', emissiveIntensity: 5 });
  box(scene, [1.7, 0.035, 0.75], [0, 3.47, 0], lightPanel);
  return textures;
}

function addLighting(scene) {
  const ambient = new THREE.HemisphereLight('#d8ecff', '#4a3020', 1.8);
  scene.add(ambient);
  const key = new THREE.DirectionalLight('#fff0d2', 4.2);
  key.position.set(3.2, 5, -1.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -6;
  key.shadow.camera.right = 6;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -6;
  key.shadow.bias = -0.0003;
  scene.add(key);
  const window = new THREE.SpotLight('#bcdcff', 28, 12, Math.PI / 4, 0.72, 1.8);
  window.position.set(4.2, 4.8, -2.4);
  window.target.position.set(-1, 0.7, 0.5);
  scene.add(window, window.target);
}

function disposeScene(scene) {
  scene.traverse((child) => {
    child.geometry?.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.filter(Boolean).forEach((surface) => {
      Object.values(surface).forEach((value) => {
        if (value?.isTexture) value.dispose();
      });
      surface.dispose();
    });
  });
}

function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#101817');
  scene.fog = new THREE.FogExp2('#101817', 0.022);
  addRoom(scene);
  addLighting(scene);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 50);
  camera.position.set(0, 1.62, 2.85);
  camera.rotation.order = 'YXZ';
  camera.lookAt(0, 1.45, -1.8);
  return { scene, camera };
}

export default function BedroomScene() {
  const mountRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const cameraRef = React.useRef(null);
  const tracerRef = React.useRef(null);
  const resetRef = React.useRef(() => {});
  const keysRef = React.useRef({});
  const [mode, setMode] = React.useState('starting');
  const [locked, setLocked] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let cancelled = false;
    let frame = 0;
    let renderer;
    let pathTracer;
    const { scene, camera } = createScene();
    cameraRef.current = camera;
    const canvas = canvasRef.current;
    const resize = () => {
      const host = mountRef.current;
      if (!host || !renderer) return;
      const width = host.clientWidth;
      const height = host.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      pathTracer?.setSize(width, height);
      pathTracer?.reset();
    };

    const start = async () => {
      if (cancelled) return;
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      try {
        const [pathTracing, passModule] = await Promise.all([
          import('three-gpu-pathtracer'),
          import('three/examples/jsm/postprocessing/Pass.js'),
        ]);
        const { PathTracingRenderer, PathTracingSceneGenerator, PhysicalPathTracingMaterial } = pathTracing;
        const { FullScreenQuad } = passModule;
        scene.updateMatrixWorld(true);
        const { bvh, textures, materials, lights } = new PathTracingSceneGenerator().generate(scene);
        const geometry = bvh.geometry;
        const tracingMaterial = new PhysicalPathTracingMaterial();
        tracingMaterial.bounces = 5;
        tracingMaterial.transmissiveBounces = 4;
        tracingMaterial.filterGlossyFactor = 0.5;
        tracingMaterial.bvh.updateFrom(bvh);
        tracingMaterial.attributesArray.updateFrom(
          geometry.attributes.normal,
          geometry.attributes.tangent,
          geometry.attributes.uv,
          geometry.attributes.color,
        );
        tracingMaterial.materialIndexAttribute.updateFrom(geometry.attributes.materialIndex);
        tracingMaterial.textures.setTextures(renderer, 1024, 1024, textures);
        tracingMaterial.materials.updateFrom(materials, textures);
        tracingMaterial.lights.updateFrom(lights);

        const tracingRenderer = new PathTracingRenderer(renderer);
        tracingRenderer.camera = camera;
        tracingRenderer.material = tracingMaterial;
        tracingRenderer.tiles.set(1, 1);
        tracingRenderer.stableNoise = true;
        const displayQuad = new FullScreenQuad(
          new THREE.MeshBasicMaterial({ map: tracingRenderer.target.texture }),
        );
        pathTracer = {
          setSize: (width, height) =>
            tracingRenderer.setSize(
              Math.max(320, Math.floor(width * 0.55)),
              Math.max(240, Math.floor(height * 0.55)),
            ),
          updateCamera: () => camera.updateMatrixWorld(),
          reset: () => tracingRenderer.reset(),
          renderSample: () => {
            camera.updateMatrixWorld();
            tracingRenderer.update();
            displayQuad.material.map = tracingRenderer.target.texture;
            displayQuad.render(renderer);
          },
          dispose: () => {
            displayQuad.dispose();
            tracingRenderer.dispose();
          },
        };
        tracerRef.current = pathTracer;
        if (!cancelled) setMode('path-traced');
      } catch {
        pathTracer = null;
        tracerRef.current = null;
        if (!cancelled) setMode('physically-based');
      }

      resize();
      const render = () => {
        if (cancelled) return;
        const keys = keysRef.current;
        const moved =
          keys.KeyW ||
          keys.KeyA ||
          keys.KeyS ||
          keys.KeyD ||
          keys.ArrowUp ||
          keys.ArrowDown ||
          keys.ArrowLeft ||
          keys.ArrowRight;
        if (moved) {
          const direction = new THREE.Vector3();
          camera.getWorldDirection(direction);
          direction.y = 0;
          direction.normalize();
          const right = new THREE.Vector3().crossVectors(direction, camera.up).normalize();
          const delta = new THREE.Vector3();
          if (keys.KeyW || keys.ArrowUp) delta.add(direction);
          if (keys.KeyS || keys.ArrowDown) delta.sub(direction);
          if (keys.KeyD || keys.ArrowRight) delta.add(right);
          if (keys.KeyA || keys.ArrowLeft) delta.sub(right);
          delta.normalize().multiplyScalar(0.045);
          const nextX = THREE.MathUtils.clamp(camera.position.x + delta.x, -4.1, 4.1);
          const nextZ = THREE.MathUtils.clamp(camera.position.z + delta.z, -3.15, 3.15);
          const inBed = nextX > -1.85 && nextX < 1.85 && nextZ > -3.0 && nextZ < 0.95;
          if (!inBed) {
            camera.position.x = nextX;
            camera.position.z = nextZ;
          }
          pathTracer?.updateCamera();
          pathTracer?.reset();
        }
        if (pathTracer) pathTracer.renderSample();
        else renderer.render(scene, camera);
        frame = window.requestAnimationFrame(render);
      };
      render();
    };

    resetRef.current = () => {
      camera.position.set(0, 1.62, 2.85);
      camera.lookAt(0, 1.45, -1.8);
      pathTracer?.updateCamera();
      pathTracer?.reset();
    };
    start();
    window.addEventListener('resize', resize);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      pathTracer?.dispose?.();
      renderer?.dispose?.();
      disposeScene(scene);
      tracerRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    const down = (event) => {
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          event.code,
        )
      ) {
        event.preventDefault();
        keysRef.current[event.code] = true;
      }
    };
    const up = (event) => {
      keysRef.current[event.code] = false;
    };
    const move = (event) => {
      if (document.pointerLockElement !== canvasRef.current || !cameraRef.current) return;
      const camera = cameraRef.current;
      camera.rotation.y -= event.movementX * 0.0018;
      camera.rotation.x -= event.movementY * 0.0018;
      camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x, -1.25, 1.25);
      tracerRef.current?.updateCamera();
      tracerRef.current?.reset();
    };
    const lock = () => setLocked(document.pointerLockElement === canvasRef.current);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    document.addEventListener('mousemove', move);
    document.addEventListener('pointerlockchange', lock);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      document.removeEventListener('mousemove', move);
      document.removeEventListener('pointerlockchange', lock);
    };
  }, []);

  const enterWalk = async () => {
    setError('');
    canvasRef.current?.focus();
    try {
      await canvasRef.current?.requestPointerLock?.();
    } catch {
      setError('Mouse look was blocked. WASD and arrow-key walking still work without pointer lock.');
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase text-teal">
            <Sparkles size={14} aria-hidden="true" /> Interactive architectural study
          </p>
          <h1 className="mt-2 text-4xl font-bold text-ink sm:text-5xl">A room made of light.</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
            Walk through a physically based bedroom study. On supported browsers, the scene progressively path
            traces global illumination in WebGL2; otherwise it uses PBR lighting and soft real-time shadows.
          </p>
        </div>
        <div className="border-l-2 border-teal pl-4">
          <p className="text-xs font-bold uppercase text-muted">Renderer</p>
          <p className="mt-1 font-bold text-ink">
            {mode === 'path-traced'
              ? 'GPU path tracing'
              : mode === 'physically-based'
                ? 'PBR WebGL fallback'
                : 'Initializing...'}
          </p>
        </div>
      </header>
      <section
        className="relative h-[70vh] min-h-[34rem] overflow-hidden border border-line bg-[#101817]"
        ref={mountRef}
      >
        <canvas
          ref={canvasRef}
          tabIndex={0}
          onClick={() => {
            if (!locked) enterWalk();
          }}
          className="block h-full w-full cursor-crosshair focus:outline-none focus:ring-2 focus:ring-teal"
          aria-label="Walkable 3D bedroom. Use WASD or arrow keys to move. Click to enable mouse look."
        />
        {!locked && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-6 pt-20">
            <div className="mx-auto flex max-w-3xl flex-wrap items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                  <MousePointer2 size={16} aria-hidden="true" /> Click to enter the room
                </p>
                <p className="mt-2 text-xs text-muted">
                  WASD or arrow keys work now · click for mouse look · Esc to release
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted">
                <span className="inline-flex items-center gap-2">
                  <Footprints size={14} aria-hidden="true" /> collision aware
                </span>
                <span className="inline-flex items-center gap-2">
                  <Eye size={14} aria-hidden="true" /> progressive samples
                </span>
              </div>
            </div>
          </div>
        )}
        {locked && (
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70" />
        )}
        <div className="absolute right-3 top-3 flex gap-2">
          <button
            type="button"
            onClick={resetRef.current}
            className="border border-line bg-paper/90 p-2 text-ink hover:border-teal"
            aria-label="Reset camera"
          >
            <RotateCcw size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => mountRef.current?.requestFullscreen?.()}
            className="border border-line bg-paper/90 p-2 text-ink hover:border-teal"
            aria-label="Open fullscreen"
          >
            <Maximize2 size={17} aria-hidden="true" />
          </button>
        </div>
      </section>
      {error && (
        <p role="alert" className="border-l-2 border-accent bg-accent/10 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}
      <div className="grid gap-px bg-line sm:grid-cols-4">
        {[
          ['Path tracing', 'Progressive WebGL2 light transport when supported'],
          ['PBR materials', 'Wood, linen, plaster, glass, metal'],
          ['Global light', 'Window, ceiling, and emissive fixtures'],
          ['Walk mode', 'Pointer lock, WASD, collision bounds'],
        ].map(([title, detail]) => (
          <div key={title} className="bg-panel p-4">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-ink">
              <Compass size={15} className="text-teal" aria-hidden="true" />
              {title}
            </p>
            <p className="mt-2 text-xs leading-5 text-muted">{detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
