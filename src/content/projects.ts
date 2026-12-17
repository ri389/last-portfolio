import * as z from "zod/mini";
import { projectSchema, type Project } from "./schema";

/**
 * Projects, shown at the stop of their `layer` (several per layer is fine), in this order.
 * To add a project: add an entry here and a matching `case-studies/<slug>.mdx`.
 * No component needs to change.
 * TODO(daril): complete descriptions, roles, stacks and links (marked "à compléter").
 */
export const projects: readonly Project[] = z.array(projectSchema).parse([
  {
    slug: "scan-reader",
    name: "Scan Reader",
    layer: "frontend",
    status: "in-progress",
    tagline: "Application Android pour lire mangas et webtoons, en ligne ou hors ligne.",
    description:
      "Application mobile gratuite pour rechercher, lire et télécharger des mangas et webtoons depuis le catalogue public de MangaDex : bibliothèque des séries suivies avec badges de nouveaux chapitres, reprise de lecture, lecteur paginé ou vertical avec zoom, et téléchargements hors ligne avec file d'attente, pause et reprise. Sans compte, sans publicité, aucune donnée collectée.",
    role: "Conception, développement et publication (projet personnel)",
    stack: ["React Native", "Expo", "TypeScript", "Expo Router", "TanStack Query", "Zustand", "SQLite + Drizzle", "EAS Update"],
    links: {},
  },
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

export const projectsByLayer = (layer: Project["layer"]) => projects.filter((p) => p.layer === layer);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
