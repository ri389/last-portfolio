import { Hero } from "@/components/sections/Hero";
import { ContactForm } from "@/components/ui/ContactForm";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { TechList } from "@/components/ui/TechBadge";
import { layerCode, layers } from "@/content/layers";
import { fullName } from "@/content/profile";
import { projectsByLayer } from "@/content/projects";
import { techByLayer } from "@/content/tech";
import { layerPalette } from "@/design/tokens";
import { t } from "@/i18n";
import { JourneyEnhancer } from "./JourneyEnhancer";

/**
 * Home page content. Server-rendered HTML, complete on its own: without 3D it reads as a
 * normal page. When the 3D runs, CSS turns each section into the panel shown at its stop.
 */
export function Journey() {
  return (
    <div className="journey">
      <main id="contenu" tabIndex={-1} className="journey-main outline-none">
        <div data-station="0" className="journey-panel journey-hero">
          <Hero />
        </div>

        {layers
          .filter((l) => l.id !== "surface" && l.id !== "bottom")
          .map((layer) => {
            if (layer.id === "surface" || layer.id === "bottom") return null;
            const layerProjects = projectsByLayer(layer.id);
            return (
              <section
                key={layer.id}
                id={layer.index === 1 ? "projets" : undefined}
                data-station={layer.index}
                aria-labelledby={`layer-${layer.id}`}
                className="journey-panel journey-layer"
                style={{ ["--accent" as string]: layerPalette[layer.index].accent }}
              >
                <div className="glass p-6 sm:p-[26px]">
                  <p className="eyebrow">
                    {layerCode(layer)} — {layer.label}
                  </p>
                  <h2 id={`layer-${layer.id}`} className="m-0 mb-2.5 text-[clamp(26px,3.2vw,38px)] font-bold leading-[1.05]">
                    {layer.title}
                  </h2>
                  <p className="m-0 mb-4 text-body">{layer.intro}</p>
                  <TechList items={techByLayer(layer.id)} label={`${t.sections.tech} ${layer.label}`} />
                </div>
                <div className="journey-projects" data-count={layerProjects.length}>
                  {layerProjects.map((project) => (
                    <div key={project.slug} className="mt-3">
                      <ProjectCard project={project} compact={layerProjects.length > 1} />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

        <section
          id="contact"
          data-station="5"
          aria-labelledby="contact-title"
          className="journey-panel journey-wall"
          data-lenis-prevent
        >
          <div className="glass border-cyan/45 p-6 sm:p-[26px]">
            <p className="eyebrow">
              {layerCode(layers[5]!)} — {layers[5]!.label}
            </p>
            <h2 id="contact-title" className="m-0 mb-2 text-[clamp(28px,4vw,44px)] font-bold leading-tight">
              {layers[5]!.title}
            </h2>
            <p className="m-0 mb-5 text-body">{layers[5]!.intro}</p>
            <ContactForm />
          </div>
        </section>
      </main>

      <div className="journey-spacer" aria-hidden="true" />
      <footer className="journey-footer mx-auto max-w-[920px] border-t border-line px-[max(5vw,16px)] py-8 text-sm text-muted">
        {t.footer.built} {fullName}.
      </footer>
      <JourneyEnhancer />
    </div>
  );
}
