"use client";

import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, type Group } from "three";
import { colors } from "@/design/tokens";
import { drawTexture, font } from "../canvas-text";
import { getCameraPath } from "../path";
import { useActiveRange } from "../rig-state";

/** Layer 05: the last corridor (violet → cyan frames) leading to the lit wall where the contact card appears. */
export function BottomWall({ fontsReady }: { fontsReady: boolean }) {
  const path = getCameraPath();
  const group = useRef<Group>(null);
  useActiveRange(group, 0.9, 1, 0.1);

  const corridor = useMemo(() => {
    const floorY = path.floorY;
    const arr: number[] = [];
    const col: number[] = [];
    const a = new Color(colors.violet);
    const b = new Color(colors.cyan);
    const c = new Color();
    for (let z = -307; z > -368; z -= 3) {
      const f = (-307 - z) / 61;
      c.copy(a).lerp(b, f);
      const w = 12 - f * 2;
      const y0 = floorY;
      const y1 = floorY + 9.5 - f * 1.5;
      const P = [[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]];
      for (let k = 0; k < 4; k++) {
        const p = P[k]!;
        const q = P[(k + 1) % 4]!;
        arr.push(p[0]!, p[1]!, z, q[0]!, q[1]!, z);
        col.push(c.r, c.g, c.b, c.r, c.g, c.b);
      }
      for (const x of [-w / 2, w / 2]) {
        arr.push(x, y0, z, x, y0, z - 3);
        col.push(c.r, c.g, c.b, c.r, c.g, c.b);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(arr, 3));
    g.setAttribute("color", new Float32BufferAttribute(col, 3));
    return g;
  }, [path]);

  const { wallMap, glowMap } = useMemo(
    () => ({
      wallMap: drawTexture(1024, 640, (x, w, h) => {
        x.fillStyle = "#081022";
        x.fillRect(0, 0, w, h);
        const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.45);
        g.addColorStop(0, "rgba(34,211,238,.55)");
        g.addColorStop(0.4, "rgba(34,211,238,.14)");
        g.addColorStop(1, "rgba(34,211,238,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        x.strokeStyle = "rgba(34,211,238,.13)";
        x.lineWidth = 1;
        for (let i = 0; i <= w; i += 24) {
          x.beginPath();
          x.moveTo(i, 0);
          x.lineTo(i, h);
          x.stroke();
        }
        for (let j = 0; j <= h; j += 24) {
          x.beginPath();
          x.moveTo(0, j);
          x.lineTo(w, j);
          x.stroke();
        }
        x.strokeStyle = "rgba(103,232,249,.9)";
        x.lineWidth = 3;
        x.shadowColor = colors.cyan;
        x.shadowBlur = 30;
        x.strokeRect(w / 2 - 200, h / 2 - 240, 400, 480);
        x.shadowBlur = 0;
        x.fillStyle = "rgba(103,232,249,.7)";
        x.font = font(500, 14, "mono");
        x.fillText("// end of stack", w / 2 - 200, h / 2 - 252);
      }),
      glowMap: drawTexture(256, 256, (x, w, h) => {
        const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
        g.addColorStop(0, "rgba(120,230,255,.5)");
        g.addColorStop(1, "rgba(120,230,255,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      }),
    }),
    // Redraw the label once web fonts are ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fontsReady],
  );

  const wall = path.wall;
  return (
    <group ref={group}>
      <lineSegments geometry={corridor}>
        <lineBasicMaterial vertexColors transparent opacity={0.7} />
      </lineSegments>
      <gridHelper args={[60, 30, "#1E6F86", "#16304A"]} position={[0, path.floorY, -345]} />
      <mesh position={wall}>
        <planeGeometry args={[46, 28]} />
        <meshBasicMaterial map={wallMap} />
      </mesh>
      <mesh position={[wall.x, wall.y, wall.z + 2]}>
        <planeGeometry args={[30, 30]} />
        <meshBasicMaterial map={glowMap} transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
    </group>
  );
}
