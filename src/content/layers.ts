import * as z from "zod/mini";
import { layerSchema, type Layer } from "./schema";

/** The six stops of the descent, in order. Copy adapted from docs/prototype. */
export const layers: readonly Layer[] = z.array(layerSchema).check(z.length(6)).parse([
  {
    id: "surface",
    index: 0,
    label: "surface",
    title: "Du pixel au serveur",
    intro: "Passe à travers l'écran : je t'emmène voir chaque couche de ce que je construis.",
  },
  {
    id: "frontend",
    index: 1,
    label: "frontend",
    title: "Ce que l'utilisateur voit et touche",
    intro: "Des interfaces rapides, accessibles et agréables, pensées composant par composant.",
    project: "immobile",
  },
  {
    id: "api",
    index: 2,
    label: "api",
    title: "Là où transitent les requêtes",
    intro:
      "Des contrats clairs, de la résilience et du temps réel. Le genre de backend qu'on oublie parce qu'il marche.",
    project: "suivi-livraisons",
  },
  {
    id: "data",
    index: 3,
    label: "data",
    title: "Là où vivent les données",
    intro:
      "Des schémas pensés pour durer, des migrations sans stress et des requêtes qui restent rapides quand le volume grimpe.",
    project: "cauri",
  },
  {
    id: "infra",
    index: 4,
    label: "infra",
    title: "Ce qui fait tourner le reste",
    intro: "Build, déploiement, monitoring : le socle sur lequel toutes les couches du dessus s'appuient.",
    project: "vigie",
  },
  {
    id: "bottom",
    index: 5,
    label: "le fond",
    title: "Tu as touché le fond. Parlons.",
    intro: "Une mission, un poste ou juste une question : laisse-moi un mot, je réponds vite.",
  },
]);

export const layerCode = (layer: Layer) => `layer ${String(layer.index).padStart(2, "0")}`;
