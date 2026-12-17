import { describe, expect, it } from "vitest";
import { layers } from "@/content/layers";
import { profile } from "@/content/profile";
import { projects, projectsByLayer } from "@/content/projects";
import { tech } from "@/content/tech";
import { brandIcons } from "@/lib/brand-icons";

describe("content", () => {
  it("has the six layers in order", () => {
    expect(layers.map((l) => l.id)).toEqual(["surface", "frontend", "api", "data", "infra", "bottom"]);
    layers.forEach((l, i) => expect(l.index).toBe(i));
  });

  it("has at least one project on each stack layer", () => {
    for (const id of ["frontend", "api", "data", "infra"] as const) {
      expect(projectsByLayer(id).length, id).toBeGreaterThan(0);
    }
  });

  it("has unique project slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("references only icons registered in lib/brand-icons", () => {
    for (const item of tech) {
      if (item.icon) expect(item.icon in brandIcons, `${item.icon} missing from brand-icons.ts`).toBe(true);
    }
  });

  it("points the CV and photo to public files", async () => {
    const { existsSync } = await import("node:fs");
    expect(existsSync(`public${profile.cv.href}`)).toBe(true);
    expect(existsSync(`public${profile.photo.src}`)).toBe(true);
  });
});
