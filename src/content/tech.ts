import * as z from "zod/mini";
import { techSchema, type Tech } from "./schema";

/**
 * Tech badges, grouped by layer. `icon` is a simple-icons export name.
 * Logos come from simple-icons (CC0 collection); each brand keeps its own trademark
 * and guidelines: logos are shown unaltered, next to the name, never as endorsement.
 * New logo: add its named import to src/lib/brand-icons.ts first.
 * TODO(daril): keep only what you master, add what is missing.
 */
export const tech: readonly Tech[] = z.array(techSchema).parse([
  { name: "React", icon: "siReact", layer: "frontend" },
  { name: "Next.js", icon: "siNextdotjs", layer: "frontend" },
  { name: "TypeScript", icon: "siTypescript", layer: "frontend" },
  { name: "Tailwind CSS", icon: "siTailwindcss", layer: "frontend" },
  { name: "Three.js", icon: "siThreedotjs", layer: "frontend" },
  { name: "React Native", icon: "siReact", layer: "frontend" },
  { name: "Expo", icon: "siExpo", layer: "frontend" },
  { name: "Node.js", icon: "siNodedotjs", layer: "api" },
  { name: "Laravel", icon: "siLaravel", layer: "api" },
  { name: "PHP", icon: "siPhp", layer: "api" },
  { name: "PostgreSQL", icon: "siPostgresql", layer: "data" },
  { name: "Zod", icon: "siZod", layer: "data" },
  { name: "SQLite", icon: "siSqlite", layer: "data" },
  { name: "Docker", icon: "siDocker", layer: "infra" },
  { name: "GitHub Actions", icon: "siGithubactions", layer: "infra" },
]);

export const techByLayer = (layer: Tech["layer"]) => tech.filter((t) => t.layer === layer);
