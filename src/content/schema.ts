import * as z from "zod/mini";

/**
 * Content schemas. Every file in src/content is parsed with these at import time.
 * `zod/mini` keeps the validator small: content is also parsed in the browser (header, gauge).
 */

const url = z.url();
const nonEmpty = z.string().check(z.trim(), z.minLength(1));

export const layerIds = ["surface", "frontend", "api", "data", "infra", "bottom"] as const;
export const layerIdSchema = z.enum(layerIds);
export type LayerId = z.infer<typeof layerIdSchema>;

export const projectStatuses = ["live", "in-progress", "upcoming"] as const;
export const projectStatusSchema = z.enum(projectStatuses);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

/** Layers that hold a project and tech (not the surface nor the bottom). */
export const stackLayerSchema = z.enum(["frontend", "api", "data", "infra"]);

export const profileSchema = z.object({
  firstName: nonEmpty,
  lastName: nonEmpty,
  title: nonEmpty,
  city: nonEmpty,
  country: nonEmpty,
  remote: z.boolean(),
  /** Shown in the header and the fast version. `null` hides the line. */
  availability: z.nullable(z.object({ open: z.boolean(), label: nonEmpty })),
  summary: nonEmpty,
  photo: z.object({ src: nonEmpty, alt: nonEmpty, width: z.number(), height: z.number() }),
  cv: z.object({ href: nonEmpty, fileName: nonEmpty }),
  links: z.object({
    github: url,
    /** `null` until provided: the link is hidden. */
    linkedin: z.nullable(url),
    /** Public address shown on the site. `null` hides it (the form still works). */
    email: z.nullable(z.email()),
  }),
});
export type Profile = z.infer<typeof profileSchema>;

export const projectSchema = z.object({
  slug: z.string().check(z.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "kebab-case slug")),
  name: nonEmpty,
  layer: stackLayerSchema,
  status: projectStatusSchema,
  tagline: nonEmpty,
  description: nonEmpty,
  role: nonEmpty,
  /** Empty until known: the stack line is hidden. */
  stack: z.array(nonEmpty),
  links: z.object({ demo: z.optional(url), code: z.optional(url) }),
  /** Cover image for cards and the 3D panel. */
  cover: z.optional(z.object({ src: nonEmpty, alt: nonEmpty })),
});
export type Project = z.infer<typeof projectSchema>;

export const layerSchema = z.object({
  id: layerIdSchema,
  index: z.int().check(z.minimum(0), z.maximum(5)),
  label: nonEmpty,
  title: nonEmpty,
  intro: nonEmpty,
  /** Slug of the project shown at this layer, if any. */
  project: z.optional(z.string()),
});
export type Layer = z.infer<typeof layerSchema>;

export const techSchema = z.object({
  name: nonEmpty,
  /** simple-icons export name (e.g. "siReact"). `null` when no official logo is available. */
  icon: z.nullable(z.string().check(z.regex(/^si[A-Z0-9]/))),
  layer: stackLayerSchema,
});
export type Tech = z.infer<typeof techSchema>;
