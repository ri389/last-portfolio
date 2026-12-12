import { CatmullRomCurve3, Vector3 } from "three";
import { smoothstep, type Stops } from "../journey/journey-math";

/**
 * Camera path of the descent (from docs/prototype): surface screen → frontend corridor →
 * api tunnel → data network → infra room → final corridor to the lit wall.
 */
const POINTS: [number, number, number][] = [
  [0, 0.5, 26], [0, 0, 8], [0, -2, -30], [5, -10, -80], [-3, -20, -130], [4, -30, -180],
  [-2, -40, -230], [0, -45.5, -272], [0, -46, -300], [0, -46, -330], [0, -46, -362],
];
/** The prototype was tuned on the first 9 points; U() rescales those positions to the full curve. */
const TUNED_POINTS = 9;

export const SAMPLES = 2400;

export interface CameraPath {
  curve: CatmullRomCurve3;
  points: Vector3[];
  tangents: Vector3[];
  sides: Vector3[];
  ups: Vector3[];
  stops: Stops;
  /** Rescale a position tuned on the prototype's shorter curve. */
  U: (x: number) => number;
  /** Sample index for a position u. */
  index: (u: number) => number;
  /** Point at u, offset in the path's cross-section by angle and radius. */
  place: (u: number, angle: number, radius: number, out: Vector3) => Vector3;
  /** End of the tuned section (entrance of the infra room) and the contact wall. */
  roomEnd: Vector3;
  wall: Vector3;
  floorY: number;
}

let cached: CameraPath | null = null;

export function getCameraPath(): CameraPath {
  if (cached) return cached;
  const vecs = POINTS.map(([x, y, z]) => new Vector3(x, y, z));
  const curve = new CatmullRomCurve3(vecs);
  const tuned = new CatmullRomCurve3(vecs.slice(0, TUNED_POINTS));
  const K = tuned.getLength() / curve.getLength();
  const U = (x: number) => x * K;

  const points = curve.getSpacedPoints(SAMPLES);
  const worldUp = new Vector3(0, 1, 0);
  const tangents: Vector3[] = [];
  const sides: Vector3[] = [];
  const ups: Vector3[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const t = curve.getTangentAt(i / SAMPLES).normalize();
    const side = new Vector3().crossVectors(t, worldUp).normalize();
    tangents.push(t);
    sides.push(side);
    ups.push(new Vector3().crossVectors(side, t).normalize());
  }
  const index = (u: number) => Math.max(0, Math.min(SAMPLES, Math.round(u * SAMPLES)));
  const place = (u: number, angle: number, radius: number, out: Vector3) => {
    const i = index(u);
    return out
      .copy(points[i]!)
      .addScaledVector(sides[i]!, Math.cos(angle) * radius)
      .addScaledVector(ups[i]!, Math.sin(angle) * radius);
  };

  cached = {
    curve,
    points,
    tangents,
    sides,
    ups,
    stops: [0, U(0.2), U(0.445), U(0.69), U(0.955), 0.985],
    U,
    index,
    place,
    roomEnd: tuned.getPointAt(1),
    wall: new Vector3(0, -45.6, -374),
    floorY: -49.4,
  };
  return cached;
}

const roomLook = new Vector3();
const ROOM_LOOK_OFFSET = new Vector3(0, 0.4, -8);

/**
 * Turns the look target towards the infra room, then the contact wall, near the bottom
 * (prototype timing). Shared by the camera rig and anything placed in front of the camera.
 */
export function blendLook(path: CameraPath, u: number, look: Vector3): Vector3 {
  const { U } = path;
  if (u > U(0.93) && u < U(0.99)) {
    const f = smoothstep((u - U(0.93)) / U(0.03)) * (1 - smoothstep((u - U(0.97)) / U(0.02)));
    look.lerp(roomLook.copy(path.roomEnd).add(ROOM_LOOK_OFFSET), f);
  }
  if (u > 0.95) look.lerp(path.wall, smoothstep((u - 0.95) / 0.03));
  return look;
}

/** Where the camera looks at position u, without pointer parallax. */
export function lookTarget(path: CameraPath, u: number, out: Vector3): Vector3 {
  return blendLook(path, u, out.copy(path.points[path.index(Math.min(1, u + 0.025))]!));
}
