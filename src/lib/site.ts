import { fullName, profile } from "@/content/profile";

/** Canonical site URL (no trailing slash). Public, so it is read directly. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const siteTitle = `${fullName} — ${profile.title}`;
export const siteDescription = `${fullName}, ${profile.title.toLowerCase()} à ${profile.city} (${profile.country}). ${profile.summary}`;

/** schema.org Person, rendered as JSON-LD in the root layout. */
export function personJsonLd() {
  const sameAs = [profile.links.github, profile.links.linkedin].filter((v): v is string => Boolean(v));
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: fullName,
    givenName: profile.firstName,
    familyName: profile.lastName,
    jobTitle: profile.title,
    url: siteUrl,
    image: `${siteUrl}${profile.photo.src}`,
    address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: "BJ" },
    sameAs,
    ...(profile.links.email ? { email: `mailto:${profile.links.email}` } : {}),
  };
}

/** JSON.stringify with `<` escaped, safe inside a <script> tag. */
export const safeJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\u003c");
