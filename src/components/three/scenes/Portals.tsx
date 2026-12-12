"use client";

import { useMemo } from "react";
import { AdditiveBlending, DoubleSide, Vector3 } from "three";
import { colors } from "@/design/tokens";
import { drawTexture, font } from "../canvas-text";
import { getCameraPath } from "../path";

/** Glowing gates between layers, labelled with the layer you are entering. */
const GATES = [
  { at: 0.325, label: "→ layer 02 — api", color: "#38BDF8" },
  { at: 0.57, label: "→ layer 03 — data", color: colors.violet },
  { at: 0.815, label: "→ layer 04 — infra", color: colors.violet },
];

export function Portals({ fontsReady }: { fontsReady: boolean }) {
  const gates = useMemo(() => {
    const path = getCameraPath();
    return GATES.map((gate) => {
      const i = path.index(path.U(gate.at));
      const position = path.points[i]!.clone();
      const target = position.clone().sub(path.tangents[i]!);
      const map = drawTexture(1024, 1024, (ctx, w, h) => {
        ctx.shadowColor = gate.color;
        ctx.shadowBlur = 40;
        ctx.strokeStyle = gate.color;
        ctx.lineWidth = 10;
        ctx.strokeRect(48, 48, w - 96, h - 96);
        ctx.shadowBlur = 0;
        ctx.lineWidth = 3;
        ctx.strokeRect(86, 86, w - 172, h - 172);
        ctx.fillStyle = gate.color;
        ctx.font = font(500, 44, "mono");
        ctx.fillText(gate.label, 120, 170);
      });
      return { key: gate.label, position, target, map };
    });
    // Redraw once web fonts are ready so labels use JetBrains Mono.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontsReady]);

  return (
    <>
      {gates.map((g) => (
        <mesh key={g.key} position={g.position} onUpdate={(m) => m.lookAt(g.target as Vector3)}>
          <planeGeometry args={[15, 15]} />
          <meshBasicMaterial map={g.map} transparent side={DoubleSide} depthWrite={false} blending={AdditiveBlending} />
        </mesh>
      ))}
    </>
  );
}
