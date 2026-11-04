import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  type BufferGeometry,
  type MeshStandardMaterial,
  type Object3D,
} from "three";
import { SCENE_LIMITS } from "./limits";
import {
  clayMaterial,
  createHeartGeometry,
  createPaw,
  createSparkleGeometry,
  type ClayColor,
} from "./shapes";
import { createWatchdog, type WatchdogLevel } from "./watchdog";

export type SceneOptions = {
  canvas: HTMLCanvasElement;
  /** Respond to pointer movement (pointer devices only). */
  pointerEnabled: boolean;
  /** Called once when the watchdog gives up and the scene stops for good. */
  onStop?: () => void;
};

export type SceneController = {
  start: () => void;
  stop: () => void;
  resize: (width: number, height: number) => void;
  /** Hero scroll progress from 0 to 1. */
  setScroll: (progress: number) => void;
  /** Pointer position from -1 to 1 on both axes. */
  setPointer: (x: number, y: number) => void;
  dispose: () => void;
};

type Floater = {
  object: Object3D;
  baseX: number;
  baseY: number;
  phase: number;
  /** Drift cycle in seconds, never below SCENE_LIMITS.minDriftCycleSeconds. */
  period: number;
  /** Fraction of SCENE_LIMITS.driftPx this object uses. */
  amplitude: number;
  /** Radians per second; never faster than one turn per secondsPerFullRotation. */
  spin: number;
};

const FOV = 35;
const CAMERA_Z = 7;
const HALF_HEIGHT = Math.tan((FOV * Math.PI) / 360) * CAMERA_Z;
const COUNT = 12;
const colors: ClayColor[] = [
  "strawberry",
  "pink",
  "lavender",
  "mint",
  "butter",
  "peach",
];

/** Small deterministic pseudo-random sequence so the layout is stable. */
function sequence(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function createScene({
  canvas,
  pointerEnabled,
  onStop,
}: SceneOptions): SceneController {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, CAMERA_Z);

  scene.add(new HemisphereLight(0xffffff, 0xffe3ea, 1.5));
  const key = new DirectionalLight(0xffffff, 1.7);
  key.position.set(2, 3, 4);
  scene.add(key);

  const group = new Group();
  scene.add(group);

  const materials: MeshStandardMaterial[] = colors.map(clayMaterial);
  const geometries: BufferGeometry[] = [];
  const heart = createHeartGeometry();
  const sparkle = createSparkleGeometry();
  geometries.push(heart, sparkle);

  const random = sequence(20261104);
  const floaters: Floater[] = [];

  for (let i = 0; i < COUNT; i += 1) {
    const material = materials[i % materials.length]!;
    const kind = i % 3; // heart, paw, sparkle
    let object: Object3D;
    if (kind === 0) {
      object = new Mesh(heart, material);
    } else if (kind === 1) {
      const paw = createPaw(material);
      geometries.push(...paw.geometries);
      object = paw.object;
    } else {
      object = new Mesh(sparkle, material);
    }
    const size = 0.28 + random() * 0.12;
    object.scale.setScalar(size);

    // Spread the objects around a ring just outside the mascot frame.
    const angle = (i / COUNT) * Math.PI * 2 + random() * 0.3;
    const ring = 0.7 + random() * 0.1;
    const u = Math.cos(angle) * ring;
    const v = Math.sin(angle) * ring;
    object.position.z = -0.3 + random() * 0.8;
    group.add(object);

    floaters.push({
      object,
      baseX: u,
      baseY: v,
      phase: random() * Math.PI * 2,
      period: SCENE_LIMITS.minDriftCycleSeconds + random() * 4,
      amplitude: 0.5 + random() * 0.5,
      spin:
        ((Math.PI * 2) / SCENE_LIMITS.secondsPerFullRotation) *
        (0.5 + random() * 0.5),
    });
  }

  let width = 1;
  let height = 1;
  let halfWidth = HALF_HEIGHT;
  let worldPerPx = (HALF_HEIGHT * 2) / height;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  let scroll = 0;
  let targetX = 0;
  let targetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let raf = 0;
  let running = false;
  let finished = false;
  let last = 0;
  let elapsed = 0;
  const watchdog = createWatchdog();
  let level: WatchdogLevel = "full";

  const applySize = () => {
    renderer.setPixelRatio(level === "full" ? pixelRatio : 1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    halfWidth = HALF_HEIGHT * camera.aspect;
    worldPerPx = (HALF_HEIGHT * 2) / height;
  };

  const frame = (now: number) => {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    const frameMs = now - last;
    last = now;
    elapsed += dt;

    const next = watchdog.record(frameMs);
    if (next !== level) {
      level = next;
      if (level === "lowRes") applySize();
      if (level === "fewer") {
        floaters.forEach((f, i) => {
          f.object.visible = i % 2 === 0;
        });
      }
      if (level === "stopped") {
        running = false;
        finished = true;
        onStop?.();
        return;
      }
    }

    pointerX += (targetX - pointerX) * 0.08;
    pointerY += (targetY - pointerY) * 0.08;

    const px = worldPerPx;
    group.position.x = pointerX * SCENE_LIMITS.pointerShiftPx * px;
    group.position.y =
      -pointerY * SCENE_LIMITS.pointerShiftPx * px +
      scroll * SCENE_LIMITS.scrollShiftPx * px;

    for (const f of floaters) {
      const drift =
        Math.sin((elapsed / f.period) * Math.PI * 2 + f.phase) *
        SCENE_LIMITS.driftPx *
        f.amplitude *
        px;
      const driftY =
        Math.cos((elapsed / f.period) * Math.PI * 2 + f.phase) *
        SCENE_LIMITS.driftPx *
        f.amplitude *
        px;
      f.object.position.x = f.baseX * halfWidth + drift;
      f.object.position.y = f.baseY * HALF_HEIGHT + driftY;
      f.object.rotation.y += f.spin * dt;
      f.object.rotation.z = Math.sin(elapsed * 0.4 + f.phase) * 0.15;
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };

  return {
    start() {
      if (running || finished) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    resize(w, h) {
      width = Math.max(1, Math.round(w));
      height = Math.max(1, Math.round(h));
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      applySize();
      if (!running) renderer.render(scene, camera);
    },
    setScroll(progress) {
      scroll = Math.min(1, Math.max(0, progress));
    },
    setPointer(x, y) {
      if (!pointerEnabled) return;
      targetX = Math.min(1, Math.max(-1, x));
      targetY = Math.min(1, Math.max(-1, y));
    },
    dispose() {
      running = false;
      finished = true;
      cancelAnimationFrame(raf);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
