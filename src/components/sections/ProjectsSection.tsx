import { projects } from "@/content/projects";
import { t } from "@/i18n";
import { ProjectCard } from "../ui/ProjectCard";

export function ProjectsSection() {
  return (
    <section id="projets" aria-labelledby="projets-title" className="py-14">
      <p className="eyebrow">{t.sections.projects.toLowerCase()}</p>
      <h2 id="projets-title" className="m-0 mb-8 text-[clamp(28px,3.6vw,42px)] font-bold leading-tight">
        {t.sections.projects}
      </h2>
      <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.slug}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}
