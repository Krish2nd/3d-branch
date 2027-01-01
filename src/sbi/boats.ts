import { ktx2 } from "./ktx";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { LEAN, shrink, crispTextures } from "./lean";
import { drop, shoreX } from "./horizon";
import { GY, JETTY_Z } from "./roads";

/** The height of the sea surface: the shore level, dropped and following the curve. */
export const seaY = (x: number, z: number): number => GY - 3.4 - drop(x, z);

export interface BoatSpec {
  name: string;
  file: string;
  /** True length and beam in metres. */
  length: number;
  beam: number;
  /** Top speed in m/s. */
  top: number;
  /** Yaw added to the model so its bow faces +z. */
  spin: number;
  /** Extra vertical squash so the model's proportions match a real hull. */
  squashY: number;
  /** Waterline height above the keel, in metres. (A share of the model's height would count the mast.) */
  draft: number;
  /** Helm place: share of beam, metres above the keel, share of length; aft is negative z. */
  helm: [number, number, number];
  /** A closed cockpit: the skipper is inside and not drawn. Otherwise they stand at the helm. */
  inside?: boolean;
  blurb: [string, string, string];
}

export const BOAT_SPECS: BoatSpec[] = [
  {
    name: "Cruiser Motor Yacht", file: "cruiser-motor-yacht.glb", length: 12.8, beam: 3, top: 13,
    spin: Math.PI, squashY: 1, draft: 0.45, helm: [0, 0.95, -0.08], inside: true,
    blurb: ["A proper cruiser with a textured hull and cabin. Anchor's up — the bay is yours.", "एक असली क्रूजर जिसकी पतवार और केबिन की बनावट है। लंगर उठा — खाड़ी आपकी है।", "खरा क्रूझर ज्याच्या हल आणि केबिनची पोत आहे. नांगर वर — खाडी तुमची आहे."],
  },
  {
    name: "Catamaran Sailboat", file: "catamaran-sailboat.glb", length: 13, beam: 7.3, top: 11,
    spin: 0, squashY: 1, draft: 0.7, helm: [0.13, 2.1, -0.36],
    blurb: ["Twin hulls and a tall rig: quiet, wide and fast.", "जुड़वां पतवार और ऊँचा मस्तूल: शांत, चौड़ी और तेज़।", "जुळी पतवारे आणि उंच मस्तूल: शांत, रुंद आणि वेगवान."],
  },
];

/** A boat at anchor or under way. The group's origin rides at the waterline, bow +z. */
export class Boat {
  readonly group = new THREE.Group();
  readonly home: { x: number; z: number; yaw: number };
  x = 0;
  z = 0;
  yaw = 0;
  speed = 0;
  readonly helmLocal = new THREE.Vector3(0, 1, 0);
  loaded = false;

  constructor(
    readonly spec: BoatSpec,
    x: number,
    z: number,
    yaw: number
  ) {
    this.home = { x, z, yaw };
    this.reset();
  }

  get name(): string {
    return this.spec.name;
  }
  get len(): number {
    return this.spec.length;
  }
  get beam(): number {
    return this.spec.beam;
  }

  /** Back at its mooring, still water bobbing. */
  reset(): void {
    this.x = this.home.x;
    this.z = this.home.z;
    this.yaw = this.home.yaw;
    this.speed = 0;
    this.group.position.set(this.x, seaY(this.x, this.z), this.z);
    this.group.rotation.set(0, this.yaw, 0);
  }

  /** Gentle bobbing while at anchor. The sailing update overrides this when under way. */
  pin(t: number): void {
    this.group.position.set(
      this.x,
      seaY(this.x, this.z) + Math.sin(t * 0.8 + this.x * 0.05 + this.z * 0.06) * 0.06,
      this.z
    );
    this.group.rotation.set(
      Math.sin(t * 0.6 + this.z * 0.05) * 0.006,
      this.yaw,
      Math.sin(t * 0.5 + this.x * 0.045) * 0.009,
      "YXZ"
    );
  }

  /** Where the skipper stands, in world space. */
  helm(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.helmLocal).applyAxisAngle(THREE.Object3D.DEFAULT_UP, this.yaw).add(this.group.position);
  }
}

let loader: GLTFLoader | null = null;
function boatLoader(): GLTFLoader {
  if (!loader) {
    loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx2);
    const draco = new DRACOLoader();
    draco.setDecoderPath(new URL("./draco/", document.baseURI).href);
    loader.setDRACOLoader(draco);
  }
  return loader;
}

/** Loads a boat's model into its group: true length, waterline at y=0, bow towards +z. */
export async function loadBoatModel(boat: Boat): Promise<void> {
  const spec = boat.spec;
  const gltf = await boatLoader().loadAsync(new URL(`./models/boats/${spec.file}`, document.baseURI).href);
  const scene = gltf.scene;
  if (LEAN) await shrink(scene, 1024);
  crispTextures(scene);
  scene.rotation.y = spec.spin;
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const horiz = Math.max(size.x, size.z);
  if (horiz > 0) scene.scale.multiplyScalar(spec.length / horiz);
  scene.scale.y *= spec.squashY;
  scene.updateMatrixWorld(true);
  const box2 = new THREE.Box3().setFromObject(scene);
  const centre = box2.getCenter(new THREE.Vector3());
  scene.position.set(-centre.x, -(box2.min.y + spec.draft), -centre.z);

  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) mesh.castShadow = true;
  });
  boat.helmLocal.set(spec.helm[0] * spec.beam, spec.helm[1] - spec.draft, spec.helm[2] * spec.length);
  boat.group.add(scene);
  boat.loaded = true;
}

/** A hull (or the jetty) as a rectangle in plan view. */
export interface HullRect {
  x: number;
  z: number;
  yaw: number;
  len: number;
  beam: number;
}

/** Distance from a point to the segment ab, in the xz plane. */
function segDist(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax, vz = bz - az;
  const wx = px - ax, wz = pz - az;
  const c1 = vx * wx + vz * wz;
  const c2 = vx * vx + vz * vz;
  const t = c2 > 0 ? Math.max(0, Math.min(1, c1 / c2)) : 0;
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

/**
 * Water between two hull rectangles: exact plan-view distance, negative by the
 * shallowest overlap when they cross (separating-axis test, then closest
 * corner-to-edge distance). A rounded-capsule approximation would let bow
 * corners clip a neighbour by up to half a beam before registering.
 */
export function hullGap(a: HullRect, b: HullRect): number {
  const fa = [Math.sin(a.yaw), Math.cos(a.yaw)];
  const sa = [Math.cos(a.yaw), -Math.sin(a.yaw)];
  const fb = [Math.sin(b.yaw), Math.cos(b.yaw)];
  const sb = [Math.cos(b.yaw), -Math.sin(b.yaw)];
  const dx = b.x - a.x, dz = b.z - a.z;
  let pen = Infinity;
  for (const ax of [fa, sa, fb, sb]) {
    const ra = (Math.abs(ax[0] * fa[0] + ax[1] * fa[1]) * a.len + Math.abs(ax[0] * sa[0] + ax[1] * sa[1]) * a.beam) / 2;
    const rb = (Math.abs(ax[0] * fb[0] + ax[1] * fb[1]) * b.len + Math.abs(ax[0] * sb[0] + ax[1] * sb[1]) * b.beam) / 2;
    const overlap = ra + rb - Math.abs(dx * ax[0] + dz * ax[1]);
    if (overlap <= 0) { pen = -1; break; }
    if (overlap < pen) pen = overlap;
  }
  if (pen >= 0) return -pen;
  const corners = (r: HullRect, f: number[], s: number[]): [number, number][] =>
    ([[-1, -1], [-1, 1], [1, 1], [1, -1]] as const).map(([u, v]): [number, number] =>
      [r.x + f[0] * (u * r.len) / 2 + s[0] * (v * r.beam) / 2, r.z + f[1] * (u * r.len) / 2 + s[1] * (v * r.beam) / 2]);
  const ca = corners(a, fa, sa);
  const cb = corners(b, fb, sb);
  let least = Infinity;
  for (const [px, pz] of ca)
    for (let i = 0; i < 4; i++) least = Math.min(least, segDist(px, pz, cb[i][0], cb[i][1], cb[(i + 1) % 4][0], cb[(i + 1) % 4][1]));
  for (const [px, pz] of cb)
    for (let i = 0; i < 4; i++) least = Math.min(least, segDist(px, pz, ca[i][0], ca[i][1], ca[(i + 1) % 4][0], ca[(i + 1) % 4][1]));
  return least;
}

/** The jetty, as something a hull can bump into. Matches the jetty in city.ts. */
const JETTY_END_X = shoreX(JETTY_Z) - 16;
const PIER: HullRect = { x: (JETTY_END_X + -80) / 2, z: JETTY_Z, yaw: Math.PI / 2, len: -80 - JETTY_END_X, beam: 3.4 };

/** The steering of a boat under way: an engine pace with rudder bite that grows with way on. */
export class Sail {
  boat: Boat | null = null;
  yaw = 0;
  speed = 0;
  /** Metres sailed since boarding. */
  metres = 0;

  enter(boat: Boat): void {
    this.boat = boat;
    this.yaw = boat.yaw;
    this.speed = 0;
    this.metres = 0;
  }

  leave(): void {
    if (this.boat) this.boat.speed = 0;
    this.boat = null;
    this.speed = 0;
  }

  update(dt: number, push: number, steer: number, t: number, fleet: Boat[] = []): void {
    const b = this.boat;
    if (!b || dt <= 0) return;
    const top = b.spec.top;
    if (push > 0) this.speed = Math.min(top, this.speed + push * 2.6 * (1 - (this.speed / (top * 1.15)) ** 2) * dt);
    else if (push < 0) this.speed = Math.max(-3, this.speed + push * 2.2 * dt);
    else this.speed -= Math.sign(this.speed) * Math.min(Math.abs(this.speed), (0.25 + Math.abs(this.speed) * 0.12) * dt);
    const bite = 0.22 + 0.8 * Math.min(1, Math.abs(this.speed) / top);
    // Right input must swing the bow screen-right. The camera looks along the
    // bow (+z), so screen-right is -x and a right turn decreases yaw — hence
    // the subtraction (cars compensate the same way in Drive).
    this.yaw -= steer * bite * dt * (this.speed < 0 ? -1 : 1) * 0.62;
    this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw));
    let nx = b.x + Math.sin(this.yaw) * this.speed * dt;
    let nz = b.z + Math.cos(this.yaw) * this.speed * dt;
    // Keep off the beach and inside the world; the bridged channel stays open.
    nx = Math.min(nx, shoreX(nz) - 9);
    nx = Math.max(-2400, Math.min(400, nx));
    nz = Math.max(-2400, Math.min(2400, nz));
    // The bridge deck hangs barely two metres over the water: no hull, let
    // alone a mast, fits under it. Crossing its line used to clip straight
    // through the span (the abrupt pop); now the boat slides along the side
    // of the bridge it approached from, turning away when the helm eases.
    if (nx < -84) {
      const halfBand = 8.2 + b.spec.beam / 2;
      if (Math.abs(nz - 33) < halfBand) {
        nz = Math.abs(b.z - 33) >= halfBand ? b.z : 33 + (b.z >= 33 ? halfBand : -halfBand);
        this.speed *= 0.94;
      }
    }
    // Never into another hull or the jetty. Moving apart is always allowed.
    const here: HullRect = { x: b.x, z: b.z, yaw: b.yaw, len: b.len, beam: b.spec.beam };
    const others: HullRect[] = [PIER, ...fleet.filter((o) => o !== b)];
    const fouls = (x: number, z: number, yaw: number): boolean =>
      others.some((o) => {
        const next = hullGap({ x, z, yaw, len: b.len, beam: b.spec.beam }, o);
        return next < 0 && next < hullGap(here, o) - 1e-6;
      });
    if (fouls(nx, nz, this.yaw)) {
      if (fouls(b.x, b.z, this.yaw)) this.yaw = b.yaw;
      nx = b.x;
      nz = b.z;
      this.speed *= -0.25;
    }
    this.metres += Math.hypot(nx - b.x, nz - b.z);
    b.x = nx;
    b.z = nz;
    b.yaw = this.yaw;
    b.speed = this.speed;
    const sp = Math.min(1, Math.abs(this.speed) / top);
    b.group.position.set(b.x, seaY(b.x, b.z) + Math.sin(t * 0.9 + b.x * 0.045 + b.z * 0.06) * (0.07 + 0.1 * sp), b.z);
    b.group.rotation.set(
      Math.sin(t * 0.7 + b.z * 0.05) * (0.006 + 0.02 * sp) - sp * 0.012,
      b.yaw,
      Math.sin(t * 0.55 + b.x * 0.05) * (0.008 + 0.014 * sp) + steer * sp * 0.03,
      "YXZ"
    );
  }

  helm(out: THREE.Vector3): THREE.Vector3 {
    return this.boat!.helm(out);
  }
}
