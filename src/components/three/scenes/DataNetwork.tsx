"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry, Object3D, Vector3, type Group, type InstancedMesh } from "three";
import { colors } from "@/design/tokens";
import { createRandom } from "../../journey/journey-math";
import { pointSizeGlsl, pointsMaterial } from "../gpu";
import { getCameraPath } from "../path";
import { useActiveRange } from "../rig-state";
import { useShaderTime } from "../use-shader-time";

/** Layer 03: a graph of data nodes; pulses run along the links (moved by the GPU). */
const pulseVertex = /* glsl */ `
  ${pointSizeGlsl}
  uniform float time;
  uniform vec3 color;
  attribute vec3 edgeEnd;
  attribute vec2 motion; // phase, speed
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float t = fract(motion.x + motion.y * time);
    vColor = color;
    vAlpha = smoothstep(0.0, 0.1, t) * smoothstep(1.0, 0.9, t);
    setPoint(mix(position, edgeEnd, t));
  }
`;

export function DataNetwork({ nodes: nodeCount, pulses: pulseCount, animate }: { nodes: number; pulses: number; animate: boolean }) {
  const path = getCameraPath();
  const group = useRef<Group>(null);
  const mesh = useRef<InstancedMesh>(null);
  const from = path.U(0.575);
  const to = path.U(0.8);
  const active = useActiveRange(group, from, to);

  const { nodes, edges, pulses, material, geometry } = useMemo(() => {
    const rnd = createRandom(41);
    const nodes = Array.from({ length: nodeCount }, () => {
      const position = path.place(rnd.range(from, to), rnd.next() * Math.PI * 2, rnd.range(3.2, 15), new Vector3());
      return { position, scale: rnd.range(0.3, 0.95), spin: rnd.range(-0.4, 0.4), cyan: rnd.next() < 0.2 };
    });
    // Link each node to its two nearest neighbours (when close enough).
    const edges: [Vector3, Vector3][] = [];
    nodes.forEach((n, i) => {
      nodes
        .map((o, j) => [j, n.position.distanceToSquared(o.position)] as const)
        .filter(([j]) => j > i)
        .sort((a, b) => a[1] - b[1])
        .slice(0, 2)
        .forEach(([j, d]) => {
          if (d < 120) edges.push([n.position, nodes[j]!.position]);
        });
    });
    const edgeGeo = new BufferGeometry();
    edgeGeo.setAttribute("position", new Float32BufferAttribute(edges.flatMap(([a, b]) => [a.x, a.y, a.z, b.x, b.y, b.z]), 3));

    const start = new Float32Array(pulseCount * 3);
    const end = new Float32Array(pulseCount * 3);
    const motion = new Float32Array(pulseCount * 2);
    for (let k = 0; k < pulseCount && edges.length; k++) {
      const [a, b] = edges[Math.floor(rnd.next() * edges.length)]!;
      start.set([a.x, a.y, a.z], k * 3);
      end.set([b.x, b.y, b.z], k * 3);
      motion.set([rnd.next(), rnd.range(0.3, 0.9)], k * 2);
    }
    const pulseGeo = new BufferGeometry();
    pulseGeo.setAttribute("position", new Float32BufferAttribute(start, 3));
    pulseGeo.setAttribute("edgeEnd", new Float32BufferAttribute(end, 3));
    pulseGeo.setAttribute("motion", new Float32BufferAttribute(motion, 2));
    const material = pointsMaterial(pulseVertex, { color: { value: new Color(colors.violetLight) }, pointSize: { value: 0.2 } });
    return { nodes, edges: edgeGeo, pulses: pulseGeo, material, geometry: new IcosahedronGeometry(1, 1) };
  }, [nodeCount, pulseCount, from, to, path]);

  const dummy = useMemo(() => new Object3D(), []);
  const placed = useRef(false);
  // Nodes spin slowly; with animation off they are placed once and stay still.
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m || !active.current || (!animate && placed.current)) return;
    const t = animate ? clock.getElapsedTime() : 0;
    nodes.forEach((n, i) => {
      dummy.position.copy(n.position);
      dummy.scale.setScalar(n.scale);
      dummy.rotation.set(n.spin * 0.5 * t, n.spin * t, 0);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    placed.current = true;
  });

  useShaderTime(useMemo(() => [material], [material]), animate, active);

  const nodeColors = useMemo(() => {
    const cyan = new Color(colors.cyan);
    const violet = new Color(colors.violet);
    return nodes.map((n) => (n.cyan ? cyan : violet));
  }, [nodes]);

  return (
    <group ref={group}>
      <instancedMesh
        ref={(m) => {
          mesh.current = m;
          if (m) nodeColors.forEach((c, i) => m.setColorAt(i, c));
        }}
        args={[geometry, undefined, nodes.length]}
        frustumCulled={false}
      >
        <meshBasicMaterial wireframe transparent opacity={0.8} />
      </instancedMesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={colors.violet} transparent opacity={0.4} />
      </lineSegments>
      <points geometry={pulses} material={material} frustumCulled={false} />
    </group>
  );
}
