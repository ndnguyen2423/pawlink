import {
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  type BufferGeometry,
  type Object3D,
} from "three";

// Procedural clay-style shapes: hearts, paws, and four-point sparkles.
// All materials are soft matte "clay" in PawLink pastels.

export const CLAY_COLORS = {
  strawberry: 0xf28fa5,
  pink: 0xf7c5d0,
  lavender: 0xd8c9f0,
  mint: 0xbde5d3,
  butter: 0xf2dea2,
  peach: 0xf4c7a8,
} as const;

export type ClayColor = keyof typeof CLAY_COLORS;

export function clayMaterial(color: ClayColor): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: CLAY_COLORS[color],
    roughness: 0.72,
    metalness: 0,
  });
}

const bevel = {
  bevelEnabled: true,
  bevelSegments: 6,
  bevelSize: 0.07,
  bevelThickness: 0.09,
  curveSegments: 18,
} as const;

export function createHeartGeometry(): BufferGeometry {
  const s = new Shape();
  s.moveTo(0.25, 0.25);
  s.bezierCurveTo(0.25, 0.25, 0.2, 0, 0, 0);
  s.bezierCurveTo(-0.3, 0, -0.3, 0.35, -0.3, 0.35);
  s.bezierCurveTo(-0.3, 0.55, -0.15, 0.77, 0.25, 0.95);
  s.bezierCurveTo(0.6, 0.77, 0.8, 0.55, 0.8, 0.35);
  s.bezierCurveTo(0.8, 0.35, 0.8, 0, 0.5, 0);
  s.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25);
  const geometry = new ExtrudeGeometry(s, { depth: 0.22, ...bevel });
  geometry.rotateZ(Math.PI); // point downward
  geometry.center();
  return geometry;
}

export function createSparkleGeometry(): BufferGeometry {
  const s = new Shape();
  const outer = 0.62;
  const inner = 0.15;
  for (let i = 0; i < 8; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 4) * i + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const geometry = new ExtrudeGeometry(s, {
    depth: 0.1,
    ...bevel,
    bevelSize: 0.04,
    bevelThickness: 0.05,
  });
  geometry.center();
  return geometry;
}

export function createPaw(material: MeshStandardMaterial): {
  object: Object3D;
  geometries: BufferGeometry[];
} {
  const group = new Group();
  const pad = new SphereGeometry(0.5, 24, 16);
  const toe = new SphereGeometry(0.2, 18, 12);
  const padMesh = new Mesh(pad, material);
  padMesh.scale.set(1.1, 0.9, 0.7);
  padMesh.position.set(0, -0.15, 0);
  group.add(padMesh);
  const toes: [number, number][] = [
    [-0.58, 0.32],
    [-0.2, 0.62],
    [0.2, 0.62],
    [0.58, 0.32],
  ];
  for (const [x, y] of toes) {
    const mesh = new Mesh(toe, material);
    mesh.position.set(x, y, 0);
    mesh.scale.set(1, 1.1, 0.8);
    group.add(mesh);
  }
  return { object: group, geometries: [pad, toe] };
}
