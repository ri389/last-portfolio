import { layers } from "@/content/layers";
import { getProject, projectSlugs } from "@/content/projects";
import { layerPalette } from "@/design/tokens";
import { t } from "@/i18n";
import { ogSize, renderOg } from "@/lib/og";

export const alt = "Étude de cas";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projectSlugs.map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const layer = layers.find((l) => l.id === project?.layer);
  return renderOg({
    eyebrow: `étude de cas · ${layer?.label ?? ""} · ${project ? t.status[project.status] : ""}`,
    title: project?.name ?? "Projet",
    subtitle: project?.tagline ?? "",
    accent: layer ? layerPalette[layer.index].accent : undefined,
  });
}
