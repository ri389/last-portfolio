import {
  siCaddy,
  siDocker,
  siDrizzle,
  siExpo,
  siFastify,
  siGithub,
  siGithubactions,
  siLaravel,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPrisma,
  siReact,
  siRedis,
  siSqlite,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siZod,
} from "simple-icons";

/**
 * The only simple-icons logos the site ships. Named imports keep the bundle small:
 * importing the whole package would pull 3,000+ logos (several MB) into the client.
 * To add a tech badge, import its icon here and reference its key in content/tech.ts.
 */
export const brandIcons = {
  siCaddy,
  siDocker,
  siDrizzle,
  siExpo,
  siFastify,
  siGithub,
  siGithubactions,
  siLaravel,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPrisma,
  siReact,
  siRedis,
  siSqlite,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siZod,
} as const;

export type BrandIconName = keyof typeof brandIcons;

export const isBrandIconName = (name: string): name is BrandIconName => name in brandIcons;
