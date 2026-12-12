import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { ExternalIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { buttonClass } from "@/components/ui/button";
import { layerCode, layers } from "@/content/layers";
import { fullName } from "@/content/profile";
import { getProject, projectSlugs } from "@/content/projects";
import type { Project } from "@/content/schema";
import { layerPalette } from "@/design/tokens";
import { t } from "@/i18n";

type MDXContent = ComponentType<{ components?: Record<string, ComponentType> }>;

export function generateStaticParams() {
  return projectSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: `${project.name} — étude de cas | ${fullName}`,
    description: project.tagline,
    alternates: { canonical: `/projets/${project.slug}` },
  };
}

/** Project facts injected into the MDX body, so they are never duplicated in prose. */
function projectComponents(project: Project): Record<string, ComponentType> {
  return {
    Role: () => <p className="my-4 text-body">{project.role}</p>,
    Stack: () =>
      project.stack.length > 0 ? (
        <ul aria-label={t.project.stack} className="my-4 flex list-none flex-wrap gap-1.5 p-0">
          {project.stack.map((s) => (
            <li key={s} className="rounded-md border border-line px-2.5 py-1.5 font-mono text-xs text-accent">
              {s}
            </li>
          ))}
        </ul>
      ) : (
        <p className="my-4 text-muted">À compléter.</p>
      ),
    Links: () => {
      const links: { href: string; label: string }[] = [];
      if (project.links.demo) links.push({ href: project.links.demo, label: t.project.demo });
      if (project.links.code) links.push({ href: project.links.code, label: t.project.code });
      if (links.length === 0) return <p className="my-4 text-muted">Liens à venir.</p>;
      return (
        <div className="my-4 flex flex-wrap gap-2.5">
          {links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost")}>
              {l.label}
              <ExternalIcon />
              <span className="sr-only"> {t.project.external}</span>
            </a>
          ))}
        </div>
      );
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { default: Body } = (await import(`@/content/case-studies/${slug}.mdx`)) as { default: MDXContent };
  const layer = layers.find((l) => l.id === project.layer);
  const accent = layer ? layerPalette[layer.index].accent : undefined;

  return (
    <main
      id="contenu"
      tabIndex={-1}
      className="mx-auto max-w-[820px] px-[max(5vw,16px)] pt-28 pb-20 outline-none sm:pt-36"
      style={accent ? { ["--accent" as string]: accent } : undefined}
    >
      <Link href="/rapide#projets" className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
        ← {t.project.back}
      </Link>
      <header className="mt-8">
        {layer ? (
          <p className="eyebrow">
            {layerCode(layer)} — {layer.label}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="m-0 text-[clamp(40px,6vw,72px)] font-bold leading-none tracking-[-0.02em]">{project.name}</h1>
          <StatusBadge status={project.status} />
        </div>
        <p className="mt-4 text-[19px] text-body">{project.tagline}</p>
      </header>
      <article>
        <Body components={projectComponents(project)} />
      </article>
    </main>
  );
}
