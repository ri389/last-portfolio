import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { projects } from "@/content/projects";

/** Every case study follows the same structure (docs/decisions.md D4). */
export const REQUIRED_SECTIONS = [
  "Le problème",
  "Mon rôle",
  "Stack",
  "Architecture",
  "Choix techniques",
  "Résultat",
  "Captures",
  "Liens",
];

describe("case studies", () => {
  for (const project of projects) {
    describe(project.slug, () => {
      const file = `src/content/case-studies/${project.slug}.mdx`;

      it("has an MDX file", () => {
        expect(existsSync(file)).toBe(true);
      });

      it("contains the required sections, in order", () => {
        const headings = readFileSync(file, "utf8")
          .split("\n")
          .filter((line) => line.startsWith("## "))
          .map((line) => line.slice(3).trim());
        expect(headings).toEqual(REQUIRED_SECTIONS);
      });

      it("injects the project facts instead of repeating them", () => {
        const source = readFileSync(file, "utf8");
        for (const tag of ["<Role />", "<Stack />", "<Links />"]) expect(source).toContain(tag);
      });
    });
  }
});
