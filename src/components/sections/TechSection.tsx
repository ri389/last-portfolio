import { layers } from "@/content/layers";
import { techByLayer } from "@/content/tech";
import { layerPalette } from "@/design/tokens";
import { t } from "@/i18n";
import { TechList } from "../ui/TechBadge";

export function TechSection() {
  const groups = layers.filter((l) => l.id !== "surface" && l.id !== "bottom");
  return (
    <section id="technos" aria-labelledby="technos-title" className="py-14">
      <p className="eyebrow">{t.sections.tech.toLowerCase()}</p>
      <h2 id="technos-title" className="m-0 mb-8 text-[clamp(28px,3.6vw,42px)] font-bold leading-tight">
        {t.sections.tech}
      </h2>
      <dl className="m-0 grid gap-6 sm:grid-cols-2">
        {groups.map((layer) => {
          if (layer.id === "surface" || layer.id === "bottom") return null;
          return (
            <div key={layer.id} style={{ ["--accent" as string]: layerPalette[layer.index].accent }}>
              <dt className="mb-2 font-mono text-sm text-accent">{layer.label}</dt>
              <dd className="m-0">
                <TechList items={techByLayer(layer.id)} label={`${t.sections.tech} ${layer.label}`} />
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
