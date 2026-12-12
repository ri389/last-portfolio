import { describe, expect, it } from "vitest";
import { getCameraPath } from "@/components/three/path";
import {
  colorsAt,
  createRandom,
  progressForStation,
  stationState,
  STATION_COUNT,
} from "@/components/journey/journey-math";

const { stops } = getCameraPath();

describe("camera path", () => {
  it("has increasing stops inside [0, 1]", () => {
    expect(stops).toHaveLength(STATION_COUNT);
    for (let i = 1; i < stops.length; i++) expect(stops[i]).toBeGreaterThan(stops[i - 1]!);
    expect(stops[0]).toBe(0);
    expect(stops[5]).toBeLessThanOrEqual(1);
  });
});

describe("stationState", () => {
  it("stops exactly on each station", () => {
    for (let i = 0; i < STATION_COUNT; i++) {
      const s = stationState(progressForStation(i), stops);
      expect(s.nearest).toBe(i);
      expect(s.dwelling).toBe(true);
      expect(s.u).toBeCloseTo(stops[i]!, 6);
    }
  });

  it("holds the camera still at the start of a segment, then travels", () => {
    const seg = 1 / (STATION_COUNT - 1);
    expect(stationState(seg * 0.1, stops).u).toBe(0);
    const mid = stationState(seg * 0.5, stops);
    expect(mid.dwelling).toBe(false);
    expect(mid.u).toBeCloseTo((stops[0] + stops[1]) / 2, 6);
  });

  it("clamps out-of-range progress", () => {
    expect(stationState(-1, stops).nearest).toBe(0);
    expect(stationState(2, stops).nearest).toBe(5);
  });
});

describe("colorsAt", () => {
  it("is cyan at the surface and violet in the data layer", () => {
    expect(colorsAt(0, stops).accent).toEqual([0x22, 0xd3, 0xee]);
    expect(colorsAt(stops[3], stops).accent).toEqual([0xa7, 0x8b, 0xfa]);
  });
});

describe("createRandom", () => {
  it("is deterministic", () => {
    const a = createRandom(3);
    const b = createRandom(3);
    expect([a.next(), a.next()]).toEqual([b.next(), b.next()]);
  });
});
