import * as THREE from "three";
import type { World } from "./world";
import type { InputState, Player } from "./player";
import type { Door, Seat } from "./types";
import { VOID } from "./places";
import { freeSpot } from "./physics";

/**
 * Walks the visitor to a place on the map. It presses the same "keys" a person would, so
 * walls, people, doors and lifts work as always, and any key of the visitor's own ends it.
 */

type Step =
  | { kind: "walk"; points: THREE.Vector3[]; floor: number }
  | { kind: "lift"; id: number; from: number; to: number; stage: "call" | "in" | "ride" | "out"; time: number };

export interface Trip {
  label: string;
  /** The place on the list, if it is one. */
  id?: string;
  goal: THREE.Vector3;
  look?: THREE.Vector3;
  /** The chair to sit down on at the end. */
  seat?: Seat;
}
/** Why a trip cannot start: a locked door on the way, or no way at all. */
export type Refused = Door | "blocked";

const FLOORS = [0, 5.1];
const angle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export class AutoWalk {
  trip: Trip | null = null;
  private steps: Step[] = [];
  private facing = 0;
  private stuck = 0;
  private tries = 0;
  private aside = 0;
  private side = 1;
  private readonly last = new THREE.Vector3();
  /** The visitor turned the view: leave it alone until then. */
  private freeLook = 0;
  private clock = 0;
  /** The trip ended: at the place, or because the way is blocked. */
  onEnd: (trip: Trip, arrived: boolean) => void = () => {};
  /** The walk is over, for whatever reason. */
  onStop: () => void = () => {};

  constructor(private readonly world: World) {}

  /** Whether segment a-b actually crosses `d`'s doorway (not merely passes near its centre). */
  private crossesDoorway(ax: number, az: number, bx: number, bz: number, d: Door): boolean {
    const c = d.collider;
    const alongHalf = d.w / 2 + 0.12;
    const x0 = d.axis === "x" ? d.center.x - alongHalf : c.min.x - 0.12;
    const x1 = d.axis === "x" ? d.center.x + alongHalf : c.max.x + 0.12;
    const z0 = d.axis === "z" ? d.center.z - alongHalf : c.min.z - 0.12;
    const z1 = d.axis === "z" ? d.center.z + alongHalf : c.max.z + 0.12;
    const dx = bx - ax, dz = bz - az;
    let t0 = 0, t1 = 1;
    if (Math.abs(dx) < 1e-9) { if (ax < x0 || ax > x1) return false; }
    else { let ta = (x0 - ax) / dx, tb = (x1 - ax) / dx; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return false; }
    if (Math.abs(dz) < 1e-9) { if (az < z0 || az > z1) return false; }
    else { let ta = (z0 - az) / dz, tb = (z1 - az) / dz; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return false; }
    return true;
  }

  /** A locked door the route would walk through, if there is one. */
  private lockedDoor(steps: Step[], from: THREE.Vector3): Door | null {
    for (const s of steps) {
      if (s.kind !== "walk") continue;
      let a = s === steps[0] ? from : s.points[0];
      for (const b of s.points) {
        for (const d of this.world.doors)
          if (!this.world.canOpen(d) && Math.abs(d.center.y - FLOORS[s.floor]) < 1.5 && this.crossesDoorway(a.x, a.z, b.x, b.z, d)) return d;
        a = b;
      }
    }
    return null;
  }

  private plan(from: THREE.Vector3, to: THREE.Vector3): Step[] {
    return this.world.nav.planRoute(from, to).map((l): Step =>
      l.type === "walk"
        ? { kind: "walk", points: l.points, floor: l.floorIdx }
        : { kind: "lift", id: l.liftId, from: l.fromFloor, to: l.toFloor, stage: "call", time: 0 }
    );
  }

  /** Whether somebody can stand near a point tapped on the map. */
  standable(p: THREE.Vector3): boolean {
    const floor = this.world.nav.floorOf(p.y);
    // The upper floor ends at its walls and has an opening above the hall.
    if (floor && (Math.abs(p.x) > 19.8 || p.z < -14 || p.z > 11.8 || (p.x > VOID.x0 && p.x < VOID.x1 && p.z > VOID.z0 && p.z < VOID.z1))) return false;
    return Math.abs(p.x) < 29 && this.world.nav.grids[floor].nearWalkable(p.x, p.z, 0.8);
  }

  /** Free floor in front of the chair they sit on (where standing up will put them). */
  private frontOf(player: Player): THREE.Vector3 {
    const s = player.seat!;
    const x = s.pos.x + Math.sin(s.rotY) * 0.72;
    const z = s.pos.z + Math.cos(s.rotY) * 0.72;
    const spot = freeSpot(this.world.spatial, x, s.pos.y, z, player.radius + 0.02, player.height, player.pos);
    return spot ? new THREE.Vector3(spot.x, s.pos.y, spot.z) : new THREE.Vector3(x, s.pos.y, z);
  }

  start(player: Player, trip: Trip): Refused | null {
    // Seated, the body is inside the chair's pocket: plan from the floor in front of it,
    // not from inside the furniture (the first steps used to lead into the seat row).
    const from = player.seat ? this.frontOf(player) : player.pos;
    const steps = this.plan(from, trip.goal);
    if (!steps.length) return "blocked";
    const locked = this.lockedDoor(steps, from);
    if (locked) return locked;
    // A route that ends somewhere else means there is no way.
    const end = steps[steps.length - 1];
    if (end.kind === "walk" && end.points.length === 1 && !this.world.nav.grids[end.floor].segmentClear(steps.length > 1 ? -15.9 : from.x, steps.length > 1 ? -3.4 : from.z, trip.goal.x, trip.goal.z, 0.2) && Math.hypot(trip.goal.x - from.x, trip.goal.z - from.z) > 1.5) return "blocked";
    this.trip = trip;
    this.steps = steps;
    this.stuck = this.tries = this.aside = this.facing = this.freeLook = 0;
    this.last.copy(player.pos);
    return null;
  }

  /** A few steps over floor that is known to be free. */
  straight(player: Player, trip: Trip): void {
    this.trip = trip;
    this.steps = [{ kind: "walk", points: [trip.goal.clone()], floor: this.world.nav.floorOf(trip.goal.y) }];
    this.stuck = this.tries = this.aside = this.facing = this.freeLook = 0;
    this.last.copy(player.pos);
  }

  stop(): void {
    if (this.trip) this.onStop();
    this.trip = null;
    this.steps = [];
  }

  private finish(arrived: boolean): void {
    const trip = this.trip!;
    this.stop();
    this.onEnd(trip, arrived);
  }

  /** The visitor looks around while walking. */
  looked(): void {
    this.freeLook = this.clock + 1.6;
  }

  /** What is left of the way, for the map. */
  get route(): THREE.Vector3[] {
    return this.steps.flatMap((s) => (s.kind === "walk" ? s.points : []));
  }
  /** On which floor each part of `route` is. */
  routeOn(floor: number): THREE.Vector3[] {
    return this.steps.flatMap((s) => (s.kind === "walk" && s.floor === floor ? s.points : []));
  }

  /** Goes on for one frame by filling in the input. */
  update(dt: number, player: Player, input: InputState): void {
    this.clock += dt;
    const trip = this.trip;
    if (!trip) return;
    if (player.seat) {
      player.stand(this.world.spatial);
      return;
    }
    const step = this.steps[0];
    if (!step) {
      // There: turn to the place, then stop.
      this.facing += dt;
      if (trip.look) this.turn(player, trip.look.x - player.pos.x, trip.look.z - player.pos.z, dt, 5);
      if (!trip.look || this.facing > 0.9) this.finish(true);
      return;
    }
    if (step.kind === "lift") this.ride(step, dt, player, input);
    else {
      const p = step.points[0];
      if (!p || Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < (step.points.length > 1 ? 0.3 : 0.16)) {
        step.points.shift();
        if (!step.points.length) this.steps.shift();
        return;
      }
      this.go(player, input, p.x, p.z, dt);
      this.unstick(step, dt, player, input);
    }
    this.last.copy(player.pos);
  }

  private turn(player: Player, x: number, z: number, dt: number, speed: number): void {
    if (this.clock < this.freeLook) return;
    const rate = 1 - Math.exp(-dt * speed);
    player.yaw += angle(Math.atan2(-x, -z) - player.yaw) * rate;
    player.pitch *= 1 - rate;
  }

  private go(player: Player, input: InputState, x: number, z: number, dt: number): void {
    const dx = x - player.pos.x, dz = z - player.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    this.turn(player, dx, dz, dt, 3.2);
    const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
    const slow = Math.min(1, 0.35 + d);
    const f = ((-sin * dx - cos * dz) / d) * slow;
    const r = ((cos * dx - sin * dz) / d) * slow;
    input.f = Math.max(0, f);
    input.b = Math.max(0, -f);
    input.r = Math.max(0, r);
    input.l = Math.max(0, -r);
    input.brisk = true;
  }

  /** Someone stands in the way: a step to the side, then a new route. */
  private unstick(step: Extract<Step, { kind: "walk" }>, dt: number, player: Player, input: InputState): void {
    const moved = Math.hypot(player.pos.x - this.last.x, player.pos.z - this.last.z);
    if (this.aside > 0) {
      this.aside -= dt;
      const next = step.points[0];
      const dx = next.x - player.pos.x, dz = next.z - player.pos.z;
      this.go(player, input, player.pos.x - dz * this.side + dx * 0.3, player.pos.z + dx * this.side + dz * 0.3, 0);
      if (this.aside <= 0) {
        const goal = step.points[step.points.length - 1];
        step.points = this.world.nav.pathOn(step.floor, player.pos, goal);
      }
      return;
    }
    this.stuck = moved < dt * 0.5 ? this.stuck + dt : Math.max(0, this.stuck - dt * 0.5);
    if (this.stuck < 0.8) return;
    this.stuck = 0;
    if (++this.tries > 6) return this.finish(false);
    this.aside = 0.55;
    this.side = -this.side;
  }

  private ride(s: Extract<Step, { kind: "lift" }>, dt: number, player: Player, input: InputState): void {
    const lifts = this.world.elevators;
    const car = lifts.cars[s.id];
    s.time += dt;
    if (s.stage === "call") {
      if (s.time < 0.1 || (s.time > 1 && Math.floor(s.time) !== Math.floor(s.time - dt))) lifts.callTo(s.id, s.from);
      this.turn(player, -1, 0, dt, 4);
      if (lifts.isReadyAt(s.id, s.from)) this.next(s, "in");
      else if (s.time > 45) this.finish(false);
    } else if (s.stage === "in") {
      this.go(player, input, -18.6, car.z, dt);
      if (player.pos.x < -18.15) {
        lifts.selectFloor(s.id, s.to);
        this.next(s, "ride");
      } else if (s.time > 6 || !lifts.isReadyAt(s.id, s.from)) {
        // The doors closed first: back off and call it again.
        if (player.pos.x > -17.2) this.next(s, "call");
      }
    } else if (s.stage === "ride") {
      this.turn(player, 1, 0, dt, 3);
      if (lifts.isReadyAt(s.id, s.to)) this.next(s, "out");
      else if (s.time > 4 && car.state === "idle" && Math.abs(car.y - FLOORS[s.to]) > 0.1) lifts.selectFloor(s.id, s.to);
      else if (s.time > 40) this.finish(false);
    } else {
      this.go(player, input, -16.2, car.z, dt);
      if (player.pos.x > -16.7) this.steps.shift();
      else if (s.time > 8) lifts.callTo(s.id, s.to);
    }
  }
  private next(s: Extract<Step, { kind: "lift" }>, stage: typeof s.stage): void {
    s.stage = stage;
    s.time = 0;
  }
}
