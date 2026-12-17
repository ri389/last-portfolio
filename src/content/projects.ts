import * as z from "zod/mini";
import { projectSchema, type Project } from "./schema";

/**
 * Projects, shown at the stop of their `layer` (several per layer is fine), in this order.
 * To add a project: add an entry here and a matching `case-studies/<slug>.mdx`.
 * No component needs to change.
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
    tagline: "Plateforme immobilière pour le Bénin : chercher un bien sur la carte, en français ou en anglais.",
    description:
      "Plateforme web de mise en relation entre personnes qui cherchent un logement à louer ou à acheter et propriétaires, agents et agences au Bénin. Recherche par zone sur une carte, annonces modérées avec coordonnées masquées, visites à planifier, favoris, espace vendeur et back-office de modération. Pensée d'abord pour le mobile, en français et en anglais, prix en FCFA.",
    role: "Conception et développement, du cahier des charges à la recette",
    stack: ["Next.js", "TypeScript", "next-intl", "MapLibre + PMTiles", "NestJS", "PostgreSQL + PostGIS", "Drizzle", "Zod"],
    links: { code: "https://github.com/ri389/Immobile" },
  },
  {
    slug: "transferts-mobile-money",
    name: "Passerelle Mobile Money",
    layer: "api",
    status: "in-progress",
    tagline: "API de transferts Mobile Money : aucun envoi en double, statuts suivis jusqu'au bout.",
    description:
      "API REST, réalisée pour un client, qui place l'agrégateur FeexPay derrière une interface simple : envoi d'argent vers un numéro Mobile Money, suivi des statuts par webhook signé et par revérification, plafonds journaliers, seuil de validation manuelle, historique, solde et journal d'audit non modifiable. Documentée en OpenAPI, avec un guide d'intégration et un faux FeexPay pour tester sans sandbox.",
    role: "Conception et développement pour un client",
    stack: ["Node.js", "TypeScript", "Fastify", "PostgreSQL", "Prisma", "OpenAPI", "Docker", "Caddy"],
    links: {},
  },
  {
    slug: "cauri",
    name: "Cauri",
    layer: "data",
    status: "in-progress",
    tagline: "Gestion transparente des tontines, avec un historique que personne ne peut modifier.",
    description:
      "Application web et mobile pour organiser une tontine : qui a cotisé, qui reçoit au prochain tour, qui est en retard. L'ordre de passage est tiré au sort de façon vérifiable par chaque membre, et chaque action est inscrite dans un journal d'audit chaîné par hachage que même un administrateur de la base ne peut pas altérer sans que cela se voie.",
    role: "Conception et développement : API, site web et application mobile",
    stack: ["TypeScript", "Fastify", "Next.js", "Expo", "PostgreSQL", "Prisma", "Zod", "Turborepo"],
    links: {},
  },
  {
    slug: "vigie",
    name: "Vigie",
    layer: "infra",
    status: "live",
    tagline: "Monitoring auto-hébergé : alertes sans fausse alarme et page de statut publique.",
    description:
      "Surveillance de sites et d'API auto-hébergée : vérifications HTTP de 30 s à 10 min, incidents ouverts seulement après plusieurs échecs consécutifs, alertes par e-mail et Telegram sans perte ni doublon, statistiques de disponibilité et de temps de réponse, et page de statut publique rendue côté serveur, lisible sans JavaScript. Tourne en production sur un VPS d'un seul vCPU.",
    role: "Conception, développement et déploiement en production",
    stack: ["Next.js", "TypeScript", "BullMQ", "Redis", "PostgreSQL", "Prisma", "Docker Compose", "Caddy"],
    links: { demo: "https://vigie.duckdns.org/status/status", code: "https://github.com/ri389/Vigie" },
  },
]);

export const projectSlugs = projects.map((p) => p.slug);

export const projectsByLayer = (layer: Project["layer"]) => projects.filter((p) => p.layer === layer);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
