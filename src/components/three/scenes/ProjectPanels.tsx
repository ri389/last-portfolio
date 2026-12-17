"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, DoubleSide, type Group, type Mesh, type Texture, Vector3 } from "three";
import { layers } from "@/content/layers";
import { projectsByLayer } from "@/content/projects";
import type { Project, Tech } from "@/content/schema";
import { techByLayer } from "@/content/tech";
import { colors, layerPalette } from "@/design/tokens";
import { t } from "@/i18n";
import { brandIcons, isBrandIconName } from "@/lib/brand-icons";
import { drawTexture, font, wrapText } from "../canvas-text";
import { getCameraPath, lookTarget } from "../path";
import { useActiveRange } from "../rig-state";

const statusColor: Record<Project["status"], string> = {
  live: colors.statusLive,
  "in-progress": colors.statusProgress,
  upcoming: colors.statusUpcoming,
};

const WORLD_UP = new Vector3(0, 1, 0);
const PANEL_W = 4.4;
const PANEL_H = 2.75;
/** Space between the panels of one stop. */
const GAP = 0.25;

/**
 * Logos too dark for the night background (Next.js, Three.js…) are drawn in the
 * site's ink colour: a monochrome logo is allowed by those brands' guidelines.
 */
function logoColor(hex: string): string {
  const c = new Color(`#${hex}`);
  const luminance = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return luminance < 0.08 ? colors.ink : `#${hex}`;
}

function panelTexture(project: Project, accent: string) {
  return drawTexture(1024, 640, (x, w, h) => {
    x.fillStyle = "rgba(6,10,22,.82)";
    x.beginPath();
    x.roundRect(8, 8, w - 16, h - 16, 28);
    x.fill();
    x.strokeStyle = accent;
    x.globalAlpha = 0.75;
    x.lineWidth = 3;
    x.stroke();
    x.globalAlpha = 1;

    x.fillStyle = accent;
    x.font = font(500, 28, "mono");
    x.fillText(`// ${t.sections.projects.toLowerCase()}`, 64, 92);

    x.fillStyle = colors.ink;
    x.font = font(700, 78);
    x.fillText(project.name, 64, 200);

    const status = t.status[project.status];
    x.font = font(500, 28, "mono");
    const sw = x.measureText(status).width + 76;
    x.strokeStyle = "rgba(255,255,255,.18)";
    x.lineWidth = 2;
    x.beginPath();
    x.roundRect(64, 236, sw, 52, 26);
    x.stroke();
    x.fillStyle = statusColor[project.status];
    x.beginPath();
    x.arc(92, 262, 8, 0, Math.PI * 2);
    x.fill();
    x.fillText(status, 114, 272);

    x.fillStyle = colors.body;
    x.font = font(400, 36);
    wrapText(x, project.tagline, 64, 360, w - 128, 50);

    x.fillStyle = accent;
    x.font = font(600, 32);
    x.fillText(`${t.project.caseStudy} →`, 64, h - 70);
  });
}

function logoTexture(item: Tech): Texture | null {
  if (!item.icon || !isBrandIconName(item.icon)) return null;
  const icon = brandIcons[item.icon];
  return drawTexture(256, 256, (x) => {
    x.fillStyle = "rgba(6,10,22,.78)";
    x.beginPath();
    x.roundRect(16, 16, 224, 224, 40);
    x.fill();
    x.strokeStyle = "rgba(255,255,255,.16)";
    x.lineWidth = 3;
    x.stroke();
    x.translate(56, 56);
    x.scale(144 / 24, 144 / 24);
    x.fillStyle = logoColor(icon.hex);
    x.fill(new Path2D(icon.path));
  });
}

interface Stop {
  key: string;
  u: number;
  /** Station frame: camera position, forward, side and up. */
  origin: Vector3;
  forward: Vector3;
  side: Vector3;
  up: Vector3;
  /** One texture per project of the layer. */
  panels: Texture[];
  logos: Texture[];
}

/**
 * Floating panels for the projects of each layer, ahead of the camera at its stop, ringed by the
 * official logos of that layer's tech. Decorative: the HTML panel holds the real link.
 */
export function ProjectPanels({ fontsReady, animate }: { fontsReady: boolean; animate: boolean }) {
  const path = getCameraPath();
  const stops = useMemo<Stop[]>(() => {
    const out: Stop[] = [];
    for (const layer of layers) {
      if (layer.id === "surface" || layer.id === "bottom") continue;
      const layerProjects = projectsByLayer(layer.id);
      if (layerProjects.length === 0) continue;
      const u = path.stops[layer.index]!;
      // Frame of the camera's view at the stop, so the panel lands where the eye looks.
      const origin = path.points[path.index(u)]!.clone();
      const forward = lookTarget(path, u, new Vector3()).sub(origin).normalize();
      const side = new Vector3().crossVectors(forward, WORLD_UP).normalize();
      out.push({
        key: layer.id,
        u,
        origin,
        forward,
        side,
        up: new Vector3().crossVectors(side, forward).normalize(),
        panels: layerProjects.map((project) => panelTexture(project, layerPalette[layer.index]!.accent)),
        logos: techByLayer(layer.id)
          .map(logoTexture)
          .filter((tex): tex is Texture => tex !== null),
      });
    }
    return out;
    // Redraw once web fonts are ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontsReady, path]);

  return (
    <>
      {stops.map((stop) => (
        <ProjectPanel key={stop.key} stop={stop} animate={animate} />
      ))}
    </>
  );
}

function ProjectPanel({ stop, animate }: { stop: Stop; animate: boolean }) {
  const group = useRef<Group>(null);
  const logos = useRef<(Mesh | null)[]>([]);
  const active = useActiveRange(group, stop.u - 0.04, stop.u + 0.03, 0);
  const { size, camera } = useThree();
  const portrait = size.width / size.height < 0.8;

  // Desktop: right of the HTML panel, logos in an arc below.
  // Portrait: in the strip between the header and the HTML panel, logos in a row above.
  const anchor = useMemo(() => {
    const distance = portrait ? 11 : 12;
    const sideOffset = portrait ? 0 : 3.3;
    const upOffset = portrait ? 4.1 : 0.2;
    return stop.origin
      .clone()
      .addScaledVector(stop.forward, distance)
      .addScaledVector(stop.side, sideOffset)
      .addScaledVector(stop.up, upOffset);
  }, [stop, portrait]);

  // Several projects: stacked on desktop, side by side on portrait screens.
  const count = stop.panels.length;
  const panelSlots = useMemo(
    () =>
      stop.panels.map((_, k) => {
        const offset = (count - 1) / 2 - k;
        return portrait ? { x: -offset * (PANEL_W + GAP), y: 0 } : { x: 0, y: offset * (PANEL_H + GAP) };
      }),
    [stop.panels, count, portrait],
  );
  const blockHalfH = portrait ? PANEL_H / 2 : (count * PANEL_H + (count - 1) * GAP) / 2;
  const fit = count > 1 ? (portrait ? 1.3 : 1.25) : 1;
  const scale = (portrait ? Math.min(0.85, (size.width / size.height) * 1.6) : 1) / fit;
  const logoSlots = useMemo(() => {
    const n = stop.logos.length;
    const spread = count > 1 && portrait ? 1.2 : 0.82;
    return stop.logos.map((_, k) => {
      if (portrait) return { x: (k - (n - 1) / 2) * spread, y: blockHalfH + 0.55, phase: k * 1.7 };
      const a = n === 1 ? 0 : (k / (n - 1) - 0.5) * 1.5;
      return { x: Math.sin(a) * (PANEL_W * 0.62), y: -blockHalfH - 0.75 - Math.cos(a) * 0.35, phase: k * 1.7 };
    });
  }, [stop.logos, portrait, count, blockHalfH]);

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g || !active.current) return;
    g.position.copy(anchor);
    g.lookAt(camera.position);
    if (!animate) return;
    const time = clock.elapsedTime;
    g.position.addScaledVector(stop.up, Math.sin(time * 0.8 + stop.u * 40) * 0.08);
    logos.current.forEach((m, k) => {
      const slot = logoSlots[k];
      if (m && slot) m.position.y = slot.y + Math.sin(time * 1.3 + slot.phase) * 0.09;
    });
  });

  return (
    <group ref={group} scale={scale}>
      {stop.panels.map((map, k) => (
        <mesh key={k} position={[panelSlots[k]!.x, panelSlots[k]!.y, 0]} renderOrder={10}>
          <planeGeometry args={[PANEL_W, PANEL_H]} />
          <meshBasicMaterial map={map} transparent side={DoubleSide} depthTest={false} depthWrite={false} fog={false} />
        </mesh>
      ))}
      {stop.logos.map((map, k) => (
        <mesh
          key={k}
          ref={(m) => {
            logos.current[k] = m;
          }}
          position={[logoSlots[k]!.x, logoSlots[k]!.y, 0.05]}
          renderOrder={11}
        >
          <planeGeometry args={[0.62, 0.62]} />
          <meshBasicMaterial map={map} transparent depthTest={false} depthWrite={false} fog={false} />
        </mesh>
      ))}
    </group>
  );
}
