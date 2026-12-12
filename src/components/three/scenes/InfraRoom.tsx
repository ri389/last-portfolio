"use client";

import { useMemo, useRef } from "react";
import { BoxGeometry, BufferGeometry, EdgesGeometry, Float32BufferAttribute, type Group } from "three";
import { colors } from "@/design/tokens";
import { createRandom } from "../../journey/journey-math";
import { pointSizeGlsl, pointsMaterial } from "../gpu";
import { getCameraPath } from "../path";
import { useActiveRange } from "../rig-state";
import { useShaderTime } from "../use-shader-time";

/** Layer 04: a server room — rows of racks on a grid floor, status LEDs blinking (on the GPU). */
const ledVertex = /* glsl */ `
  ${pointSizeGlsl}
  uniform float time;
  attribute vec3 blink; // phase, frequency, kind (0 = ok, 1 = activity)
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float on = step(0.2, sin(time * blink.y + blink.x));
    float v = mix(0.15, 1.0, on);
    vColor = blink.z > 0.5 ? vec3(v, v * 0.45, v * 0.5) : vec3(v * 0.2, v * 0.9, v * 0.95);
    vAlpha = 1.0;
    setPoint(position);
  }
`;

export function InfraRoom({ animate }: { animate: boolean }) {
  const path = getCameraPath();
  const group = useRef<Group>(null);
  const from = path.U(0.8);
  const to = 0.97;
  const active = useActiveRange(group, from, to);

  const { racks, leds, material, grid } = useMemo(() => {
    const rnd = createRandom(51);
    const end = path.roomEnd;
    const floorY = path.floorY;
    const box = new EdgesGeometry(new BoxGeometry(2.2, 5.4, 1.4)).attributes.position!.array as Float32Array;
    const rackArr: number[] = [];
    const ledPos: number[] = [];
    const ledBlink: number[] = [];
    for (const x of [-5.2, -8.6, 5.2, 8.6]) {
      for (let z = end.z + 42; z > end.z - 4; z -= 3.2) {
        for (let j = 0; j < box.length; j += 3) rackArr.push(box[j]! + x, box[j + 1]! + floorY + 2.7, box[j + 2]! + z);
        for (let l = 0; l < 7; l++) {
          ledPos.push(x - Math.sign(x) * 1.12, floorY + 0.8 + l * 0.65, z + rnd.range(-0.4, 0.4));
          ledBlink.push(rnd.next() * Math.PI * 2, rnd.range(1, 5), rnd.next() < 0.8 ? 0 : 1);
        }
      }
    }
    const racks = new BufferGeometry();
    racks.setAttribute("position", new Float32BufferAttribute(rackArr, 3));
    const leds = new BufferGeometry();
    leds.setAttribute("position", new Float32BufferAttribute(ledPos, 3));
    leds.setAttribute("blink", new Float32BufferAttribute(ledBlink, 3));
    const material = pointsMaterial(ledVertex, { pointSize: { value: 0.22 } });
    return { racks, leds, material, grid: { position: [end.x, floorY, end.z + 20] as [number, number, number] } };
  }, [path]);

  useShaderTime(useMemo(() => [material], [material]), animate, active);

  return (
    <group ref={group}>
      <gridHelper args={[140, 70, "#6D5BD0", "#2A2350"]} position={grid.position} />
      <lineSegments geometry={racks}>
        <lineBasicMaterial color={colors.violet} transparent opacity={0.55} />
      </lineSegments>
      <points geometry={leds} material={material} frustumCulled={false} />
    </group>
  );
}
