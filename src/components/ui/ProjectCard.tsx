import Link from "next/link";
import { layers, layerCode } from "@/content/layers";
import type { Project } from "@/content/schema";
import { t } from "@/i18n";
import { ExternalIcon } from "./icons";
import { StatusBadge } from "./StatusBadge";

export function ProjectCard({
  project,
  headingLevel = 3,
  compact = false,
}: {
  project: Project;
  headingLevel?: 2 | 3;
  /** Several projects at one stop: name, status, tagline and links only (the case study has the rest). */
  compact?: boolean;
}) {
  const layer = layers.find((l) => l.id === project.layer);
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className={`glass flex h-full flex-col ${compact ? "p-5" : "p-6 sm:p-[26px]"}`}>
      {layer && !compact ? (
        <p className="eyebrow">
          {layerCode(layer)} — {layer.label}
        </p>
      ) : null}
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <Heading className="m-0 text-[21px] font-medium leading-tight">{project.name}</Heading>
        <StatusBadge status={project.status} />
      </div>
      <p className="project-tagline m-0 mb-3 text-body">{project.tagline}</p>
      {compact ? null : (
        <p className="m-0 mb-4 text-sm text-muted">
          <span className="text-body">{t.project.role} :</span> {project.role}
        </p>
      )}
      {project.stack.length > 0 && !compact ? (
        <ul aria-label={t.project.stack} className="m-0 mb-4 flex list-none flex-wrap gap-1.5 p-0">
          {project.stack.map((s) => (
            <li key={s} className="rounded-md border border-line px-2.5 py-1.5 font-mono text-xs text-accent">
              {s}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-2 text-[15px]">
        <Link href={`/projets/${project.slug}`} className="font-medium text-accent underline-offset-4 hover:underline">
          {t.project.caseStudy} <span className="sr-only">: {project.name}</span>→
        </Link>
        {project.links.demo ? (
          <a href={project.links.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent underline-offset-4 hover:underline">
            {t.project.demo}
            <ExternalIcon />
            <span className="sr-only"> {t.project.external}</span>
          </a>
        ) : null}
        {project.links.code ? (
          <a href={project.links.code} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent underline-offset-4 hover:underline">
            {t.project.code}
            <ExternalIcon />
            <span className="sr-only"> {t.project.external}</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
