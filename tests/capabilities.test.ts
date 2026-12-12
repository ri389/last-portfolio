import { describe, expect, it } from "vitest";
import { decideMode, type Environment } from "@/components/journey/capabilities";

const desktop: Environment = { webgl: true, reducedMotion: false, saveData: false, deviceMemory: 8, cores: 8, mobile: false };

describe("decideMode", () => {
  it("runs the 3D at high quality on a capable desktop", () => {
    expect(decideMode(desktop)).toEqual({ mode: "immersive", tier: "high" });
  });

  it("uses medium quality on mobile", () => {
    expect(decideMode({ ...desktop, mobile: true })).toEqual({ mode: "immersive", tier: "medium" });
  });

  it.each([
    [{ webgl: false }, "no-webgl"],
    [{ reducedMotion: true }, "reduced-motion"],
    [{ saveData: true }, "save-data"],
    [{ deviceMemory: 1 }, "low-end"],
    [{ softwareGL: true }, "low-end"],
    [{ preference: "quick" as const }, "user-choice"],
  ])("falls back to the fast version (%o)", (patch, reason) => {
    expect(decideMode({ ...desktop, ...patch })).toEqual({ mode: "quick", reason });
  });

  it("lets an explicit choice override reduced motion, but never missing WebGL", () => {
    expect(decideMode({ ...desktop, reducedMotion: true, preference: "immersive" }).mode).toBe("immersive");
    expect(decideMode({ ...desktop, webgl: false, preference: "immersive" }).mode).toBe("quick");
  });

  it("runs a weak device in low quality when the visitor asks for 3D", () => {
    expect(decideMode({ ...desktop, deviceMemory: 1, preference: "immersive" })).toEqual({ mode: "immersive", tier: "low" });
  });
});
