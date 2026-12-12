import * as z from "zod/mini";
import { projectSchema, type Project } from "./schema";

/**
 * One project per layer. To add a project: add an entry here and a matching
 * `case-studies/<slug>.mdx`. No component needs to change.
 * TODO(daril): complete descriptions, roles, stacks and links (marked "à compléter").
 */
export const projects: readonly Project[] = z.array(projectSchema).parse([
  {
    slug: "immobile",
    name: "Immobile",
    layer: "frontend",
    status: "in-progress",
    tagline: "Application en cours de développement.",
    description: "Description à compléter.",
    role: "Conception et développement",
    stack: [],
    links: {},
  },
  {
    slug: "suivi-livraisons",
    name: "Suivi de livraisons",
    layer: "api",
    status: "upcoming",
    tagline: "Suivi de livraisons en temps réel.",
    description: "Description à compléter.",
    role: "Conception et développement",
    stack: [],
    links: {},
  },
  {
    slug: "cauri",
    name: "Cauri",
    layer: "data",
    status: "in-progress",
    tagline: "Gestion transparente de tontines.",
    description: "Description à compléter.",
    role: "Conception et développement",
    stack: [],
    links: {},
  },
  {
    slug: "vigie",
    name: "Vigie",
    layer: "infra",
    status: "live",
    tagline: "Monitoring et page de statut auto-hébergés.",
    description: "Description à compléter.",
    role: "Conception et développement",
    stack: [],
    links: {},
  },
]);

export const projectSlugs = projects.map((p) => p.slug);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
