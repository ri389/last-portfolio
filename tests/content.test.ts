import * as icons from "simple-icons";
import { describe, expect, it } from "vitest";
import { layers } from "@/content/layers";
import { profile } from "@/content/profile";
import { getProject, projects } from "@/content/projects";
import { tech } from "@/content/tech";

describe("content", () => {
  it("has the six layers in order", () => {
    expect(layers.map((l) => l.id)).toEqual(["surface", "frontend", "api", "data", "infra", "bottom"]);
    layers.forEach((l, i) => expect(l.index).toBe(i));
  });

  it("links every layer project to an existing project on the same layer", () => {
    for (const layer of layers) {
      if (!layer.project) continue;
      const project = getProject(layer.project);
      expect(project, layer.project).toBeDefined();
      expect(project?.layer).toBe(layer.id);
    }
  });

  it("has unique project slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("references only icons that exist in simple-icons", () => {
    const available = icons as unknown as Record<string, unknown>;
    for (const item of tech) {
      if (item.icon) expect(available[item.icon], item.icon).toBeDefined();
    }
  });

  it("points the CV and photo to public files", async () => {
    const { existsSync } = await import("node:fs");
    expect(existsSync(`public${profile.cv.href}`)).toBe(true);
    expect(existsSync(`public${profile.photo.src}`)).toBe(true);
  });
});
