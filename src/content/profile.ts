import { profileSchema } from "./schema";

/**
 * Identity, links and availability. Edit freely: the schema validates on import.
 * TODO(daril): set `links.linkedin`, `links.email` and confirm `availability`.
 */
export const profile = profileSchema.parse({
  firstName: "Daril",
  lastName: "ARALE",
  title: "Développeur fullstack",
  city: "Cotonou",
  country: "Bénin",
  remote: true,
  availability: { open: true, label: "Disponible pour un poste ou une mission" },
  summary:
    "Je conçois et développe des applications web de bout en bout : l'interface, l'API, la base de données et l'infrastructure qui les fait tourner.",
  photo: {
    src: "/images/daril-arale.jpg",
    alt: "Portrait de Daril ARALE",
    width: 1024,
    height: 1280,
  },
  cv: { href: "/Daril-Arale-CV.pdf", fileName: "Daril-Arale-CV.pdf" },
  links: {
    github: "https://github.com/ri389",
    linkedin: null,
    email: null,
  },
});

export const fullName = `${profile.firstName} ${profile.lastName}`;
