/** French UI strings. Content (projects, profile) lives in src/content. */
export const fr = {
  locale: "fr-FR",
  skipToContent: "Aller au contenu",
  nav: {
    label: "Navigation principale",
    projects: "Projets",
    cv: "CV",
    downloadCv: "Télécharger mon CV",
    github: "GitHub",
    linkedin: "LinkedIn",
    contact: "Contact",
    contactMe: "Me contacter",
    quick: "Version rapide",
    immersive: "Version immersive",
  },
  status: {
    live: "en ligne",
    "in-progress": "en cours",
    upcoming: "à venir",
  },
  hero: {
    remote: "ouvert au télétravail",
    enter: "Entrer",
    seeProjects: "Voir les projets",
  },
  sections: {
    about: "En bref",
    projects: "Projets",
    tech: "Technologies",
    contact: "Contact",
  },
  project: {
    caseStudy: "Lire l'étude de cas",
    demo: "Démo",
    code: "Code source",
    role: "Mon rôle",
    stack: "Stack",
    back: "Retour aux projets",
    external: "(nouvel onglet)",
  },
  contact: {
    intro: "Une mission, un poste ou une question : laisse-moi un mot, je réponds vite.",
    name: "Ton nom",
    email: "Ton email",
    message: "Ton message",
    honeypot: "Ne pas remplir ce champ",
    submit: "Envoyer le message",
    sending: "Envoi…",
    success: "Merci, ton message est bien parti. Je te réponds rapidement.",
    errors: {
      name: "Indique ton nom.",
      email: "Indique un email valide.",
      messageShort: "Écris un message d'au moins 10 caractères.",
      messageLong: "Ton message est trop long (5 000 caractères maximum).",
      rateLimited: "Trop de messages envoyés. Réessaie dans quelques minutes.",
      unavailable: "L'envoi est indisponible pour le moment. Écris-moi directement par email ou sur LinkedIn.",
      network: "Impossible d'envoyer le message. Vérifie ta connexion et réessaie.",
      unknown: "Une erreur est survenue. Réessaie dans un instant.",
    },
  },
  journey: {
    gauge: "Couches du site",
    loading: "initialisation de la sonde…",
    transit: "en transit →",
    scrollHint: "scroll pour entrer ↓",
  },
  footer: {
    built: "Conçu et développé par",
  },
} as const;

export type Dictionary = typeof fr;
