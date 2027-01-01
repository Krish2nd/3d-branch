import { ktx2 } from "./ktx";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { LEAN, shrink, crispTextures } from "./lean";

/**
 * The real supercars of the luxury collection: Draco-compressed models authored in
 * centimetres (a 0.01 root scale) with their fronts already towards +z. Each is
 * scaled — multiplicatively, never reset — until it is its true length in metres,
 * centred on its wheels' midpoint and resting on its tyres at y=0.
 */

export interface RealCar {
  group: THREE.Group;
  /** Wheel spin/steer pivots measured from the model, when they resolve cleanly. */
  wheels?: RealWheels;
  /** Recolours the model's paint material(s). */
  repaint: (hex: number) => void;
  /** Puts the paint back as the model was authored. */
  resetPaint: () => void;
}

export interface RealWheels {
  front: THREE.Group[];
  all: THREE.Group[];
  r: number;
  angle: number;
}

/** A copy of `geo` holding only the listed triangles (expanded, unindexed). */
function subGeometry(geo: THREE.BufferGeometry, tris: number[]): THREE.BufferGeometry {
  const index = geo.index;
  const out = new THREE.BufferGeometry();
  for (const [name, attrRaw] of Object.entries(geo.attributes)) {
    const attr = attrRaw as THREE.BufferAttribute;
    const arr = new Float32Array(tris.length * 3 * attr.itemSize);
    let o = 0;
    for (const t of tris) {
      for (let k = 0; k < 3; k++) {
        const vi = index ? index.getX(t * 3 + k) : t * 3 + k;
        // getComponent undoes the packing (compressed models store whole numbers
        // meaning -1 to 1); copying the raw array made panels kilometres wide.
        for (let c = 0; c < attr.itemSize; c++) arr[o++] = attr.getComponent(vi, c);
      }
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, attr.itemSize));
  }
  return out;
}

/**
 * Gives the model's wheels pivots so they can roll (and the front ones steer)
 * like the built cars: each wheel — or each wheel's share of a merged wheel
 * mesh — is attached under a spin pivot at its hub centre, fronts nested in a
 * steer pivot. Hubs are measured from the wheel/tyre/rim vertices themselves
 * (quadrant bounding boxes, in the normalised group space where the car rests
 * on y=0 facing +z). Anything that does not cleanly resolve to four hubs is
 * left exactly as authored. Returns the same shape App animates for built
 * luxury cars: spin the `all` pivots by distance/radius, steer the `front`.
 */
function buildWheelPivots(group: THREE.Group): RealWheels | undefined {
  try {
    group.updateMatrixWorld(true);
    const candidates: THREE.Mesh[] = [];
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const byName = /wheel|tire|tyre/i.test(mesh.name);
      const byMat = mats.some((m) => /tire|tyre|rubber|rim/i.test(m?.name ?? ""));
      if (byName || byMat) candidates.push(mesh);
    });
    if (!candidates.length) return undefined;
    const v = new THREE.Vector3();
    const flat: number[] = [];
    for (const mesh of candidates) {
      const pos = (mesh.geometry as THREE.BufferGeometry).attributes.position as THREE.BufferAttribute | undefined;
      if (!pos) continue;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
        if (Math.abs(v.x) >= 0.45 && v.y <= 0.95) flat.push(v.x, v.y, v.z);
      }
    }
    if (flat.length < 600) return undefined;
    interface Hub { pos: THREE.Vector3; steer: THREE.Group | null; spin: THREE.Group | null }
    const hubs: Hub[] = [];
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        let n = 0;
        const mn = new THREE.Vector3(Infinity, Infinity, Infinity);
        const mx = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
        for (let i = 0; i < flat.length; i += 3) {
          const x = flat[i], y = flat[i + 1], z = flat[i + 2];
          if (Math.sign(x) !== sx || Math.sign(z) !== sz) continue;
          n++;
          mn.min(v.set(x, y, z));
          mx.max(v.set(x, y, z));
        }
        if (n < 50) return undefined;
        const c = mn.clone().add(mx).multiplyScalar(0.5);
        if (c.y < 0.15 || c.y > 0.55 || Math.abs(c.x) < 0.6 || Math.abs(c.z) < 0.8) return undefined;
        hubs.push({ pos: c, steer: null, spin: null });
      }
    }
    if (hubs.length !== 4) return undefined;
    const pivotFor = (hi: number): THREE.Group => {
      const h = hubs[hi];
      if (!h.spin) {
        const steer = new THREE.Group();
        steer.position.copy(h.pos);
        group.add(steer);
        const spin = new THREE.Group();
        steer.add(spin);
        h.steer = steer;
        h.spin = spin;
      }
      return h.spin;
    };
    const makePart = (src: THREE.Mesh, geo: THREE.BufferGeometry, parent: THREE.Object3D): THREE.Mesh => {
      const m = new THREE.Mesh(geo, src.material);
      m.name = src.name;
      m.position.copy(src.position);
      m.quaternion.copy(src.quaternion);
      m.scale.copy(src.scale);
      m.castShadow = src.castShadow;
      m.receiveShadow = src.receiveShadow;
      parent.add(m);
      return m;
    };
    const used = new Set<number>();
    const c = new THREE.Vector3();
    for (const mesh of candidates) {
      const geo = mesh.geometry as THREE.BufferGeometry;
      const pos = geo.attributes.position as THREE.BufferAttribute | undefined;
      if (!pos) continue;
      const triCount = Math.floor((geo.index ? geo.index.count : pos.count) / 3);
      if (!triCount) continue;
      const buckets = new Map<number, number[]>();
      const rest: number[] = [];
      let matched = 0;
      for (let t = 0; t < triCount; t++) {
        c.set(0, 0, 0);
        for (let k = 0; k < 3; k++) {
          const vi = geo.index ? geo.index.getX(t * 3 + k) : t * 3 + k;
          c.add(v.fromBufferAttribute(pos, vi).applyMatrix4(mesh.matrixWorld));
        }
        c.multiplyScalar(1 / 3);
        let best = -1;
        let bestD = Infinity;
        hubs.forEach((h, hi) => {
          const dx = c.x - h.pos.x;
          const dz = c.z - h.pos.z;
          const d = dx * dx + dz * dz;
          if (d < bestD) { bestD = d; best = hi; }
        });
        if (bestD < 0.55 * 0.55 && c.y < 1.0 && Math.abs(c.x) > 0.4) {
          const arr = buckets.get(best) ?? [];
          arr.push(t);
          buckets.set(best, arr);
          matched++;
        } else rest.push(t);
      }
      if (matched / triCount < 0.85) continue;
      if (buckets.size === 1 && rest.length === 0) {
        const hi = [...buckets.keys()][0];
        mesh.updateMatrixWorld(true);
        pivotFor(hi).attach(mesh);
        used.add(hi);
        continue;
      }
      const parent = mesh.parent;
      if (!parent) continue;
      const parts: { mesh: THREE.Mesh; hub: number }[] = [];
      for (const [hi, tris] of buckets) parts.push({ mesh: makePart(mesh, subGeometry(geo, tris), parent), hub: hi });
      if (rest.length) makePart(mesh, subGeometry(geo, rest), parent);
      parent.remove(mesh);
      for (const p of parts) {
        p.mesh.updateMatrixWorld(true);
        pivotFor(p.hub).attach(p.mesh);
        used.add(p.hub);
      }
    }
    if (used.size < 2) return undefined;
    const front: THREE.Group[] = [];
    const all: THREE.Group[] = [];
    let rSum = 0;
    hubs.forEach((h, hi) => {
      if (!used.has(hi)) return;
      if (h.spin) all.push(h.spin);
      if (h.pos.z > 0 && h.steer) front.push(h.steer);
      rSum += h.pos.y;
    });
    const r = THREE.MathUtils.clamp(rSum / used.size, 0.18, 0.5);
    return { front, all, r, angle: 0 };
  } catch {
    return undefined;
  }
}

export async function loadRealCar(file: string, targetLength: number, paintTest: string): Promise<RealCar> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx2);
  const draco = new DRACOLoader();
  draco.setDecoderPath(new URL("./draco/", document.baseURI).href);
  loader.setDRACOLoader(draco);
  const gltf = await loader.loadAsync(new URL(`./models/luxury/${file}`, document.baseURI).href);
  const scene = gltf.scene;
  if (LEAN) await shrink(scene, 1024);
  crispTextures(scene);

  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const horiz = Math.max(size.x, size.z);
  if (horiz > 0) scene.scale.multiplyScalar(targetLength / horiz);
  scene.updateMatrixWorld(true);
  const box2 = new THREE.Box3().setFromObject(scene);
  const centre = box2.getCenter(new THREE.Vector3());
  // Ground on the tyres, not the lowest bodywork: several models carry an
  // underbody tray below the wheels (measured up to ~10cm), which would
  // otherwise leave the car floating on its shadow.
  const wheelBox = new THREE.Box3();
  let wheelMin = Infinity;
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && /wheel|tire|tyre/i.test(o.name)) {
      wheelBox.setFromObject(o);
      wheelMin = Math.min(wheelMin, wheelBox.min.y);
    }
  });
  scene.position.set(-centre.x, -(wheelMin < Infinity ? wheelMin : box2.min.y), -centre.z);

  const paints: { mat: THREE.MeshStandardMaterial; orig: number }[] = [];
  const test = new RegExp(paintTest);
  const seen = new Set<THREE.Material>();
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (!m || seen.has(m)) continue;
      seen.add(m);
      const std = m as THREE.MeshStandardMaterial;
      // Double-sided: in POV the driver sits inside the shell — pillars,
      // roof lining and the rear cabin must read from the inside too.
      std.side = THREE.DoubleSide;
      // Glass: transmission forces an extra full-scene render pass every
      // frame it is on screen (and its own shader compiles) — ruinous on
      // phone GPUs. Plain transparency reads as glass at a fraction of
      // the cost. Done before first render, so no needsUpdate churn.
      const phys = m as THREE.MeshPhysicalMaterial;
      if (phys.isMeshPhysicalMaterial && phys.transmission > 0) {
        phys.transmission = 0;
        phys.transparent = true;
        phys.opacity = 0.35;
      }
      if (test.test(std.name ?? "") && std.color) paints.push({ mat: std, orig: std.color.getHex() });
    }
  });

  const group = new THREE.Group();
  group.add(scene);
  const wheels = buildWheelPivots(group);
  return {
    group,
    wheels,
    repaint: (hex: number) => {
      for (const p of paints) p.mat.color.setHex(hex);
    },
    resetPaint: () => {
      for (const p of paints) p.mat.color.setHex(p.orig);
    },
  };
}
