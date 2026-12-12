import { z } from "zod";

/** Content schemas. Every file in src/content is parsed with these at import time. */

const url = z.url();
const nonEmpty = z.string().trim().min(1);

export const layerIds = ["surface", "frontend", "api", "data", "infra", "bottom"] as const;
export const layerIdSchema = z.enum(layerIds);
export type LayerId = z.infer<typeof layerIdSchema>;

export const projectStatuses = ["live", "in-progress", "upcoming"] as const;
export const projectStatusSchema = z.enum(projectStatuses);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const profileSchema = z.object({
  firstName: nonEmpty,
  lastName: nonEmpty,
  title: nonEmpty,
  city: nonEmpty,
  country: nonEmpty,
  remote: z.boolean(),
  /** Shown in the header and the fast version. `null` hides the line. */
  availability: z.object({ open: z.boolean(), label: nonEmpty }).nullable(),
  summary: nonEmpty,
  photo: z.object({ src: nonEmpty, alt: nonEmpty, width: z.number(), height: z.number() }),
  cv: z.object({ href: nonEmpty, fileName: nonEmpty }),
  links: z.object({
    github: url,
    /** `null` until provided: the link is hidden. */
    linkedin: url.nullable(),
    /** Public address shown on the site. `null` hides it (the form still works). */
    email: z.email().nullable(),
  }),
});
export type Profile = z.infer<typeof profileSchema>;

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "kebab-case slug"),
  name: nonEmpty,
  layer: layerIdSchema.exclude(["surface", "bottom"]),
  status: projectStatusSchema,
  tagline: nonEmpty,
  description: nonEmpty,
  role: nonEmpty,
  /** Empty until known: the stack line is hidden. */
  stack: z.array(nonEmpty),
  links: z.object({ demo: url.optional(), code: url.optional() }),
  /** Cover image for cards and the 3D panel. */
  cover: z.object({ src: nonEmpty, alt: nonEmpty }).optional(),
});
export type Project = z.infer<typeof projectSchema>;

export const layerSchema = z.object({
  id: layerIdSchema,
  index: z.number().int().min(0).max(5),
  label: nonEmpty,
  title: nonEmpty,
  intro: nonEmpty,
  /** Slug of the project shown at this layer, if any. */
  project: z.string().optional(),
});
export type Layer = z.infer<typeof layerSchema>;

export const techSchema = z.object({
  name: nonEmpty,
  /** simple-icons export name (e.g. "siReact"). `null` when no official logo is available. */
  icon: z.string().regex(/^si[A-Z0-9]/).nullable(),
  layer: layerIdSchema.exclude(["surface", "bottom"]),
});
export type Tech = z.infer<typeof techSchema>;
