"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type Group,
  type MeshBasicMaterial,
  type ShaderMaterial,
} from "three";
import { profile } from "@/content/profile";
import { colors } from "@/design/tokens";
import { smoothstep } from "../../journey/journey-math";
import { getCameraPath } from "../path";
import { rig, useActiveRange } from "../rig-state";

/** Wireframe browser window (layer 00) the visitor flies through, with the portrait as a hologram. */

const RECTS: [number, number, number, number][] = [
  [0, 0, 18, 11], [0, 4.6, 18, 1.4], [-6.6, -1, 3.6, 7.6], [-6.6, 4.6, 0.6, 0.6], [-5.6, 4.6, 0.6, 0.6],
  [-1.4, 2.2, 4.6, 0.6], [-1.4, 1, 4.6, 0.3], [-1.4, 0.2, 4.6, 0.3], [-1.9, -0.6, 3.6, 0.3], [-2.2, -2.4, 3, 1],
  [4.7, -0.5, 6, 7.4],
];

const hologramVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const hologramFragment = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 tint;
  uniform float time;
  uniform float imageAspect;
  varying vec2 vUv;

  void main() {
    // Cover-fit the portrait into the 4:5 plane, anchored towards the top.
    vec2 uv = vUv;
    float planeAspect = 0.8;
    if (imageAspect > planeAspect) uv.x = (uv.x - 0.5) * planeAspect / imageAspect + 0.5;
    else uv.y = 1.0 - (1.0 - uv.y) * imageAspect / planeAspect;

    // Rare horizontal glitch.
    float glitch = step(0.985, fract(sin(floor(time * 6.0)) * 43758.5453));
    uv.x += glitch * 0.015 * sin(vUv.y * 80.0);

    float luma = dot(texture2D(map, uv).rgb, vec3(0.299, 0.587, 0.114));
    luma = pow(clamp(luma * 1.15, 0.0, 1.0), 0.9);
    float scan = 0.62 + 0.38 * step(0.5, fract(vUv.y * 160.0 - time * 0.6));
    float fade = smoothstep(0.0, 0.25, vUv.y);
    float flicker = 0.9 + 0.06 * sin(time * 7.0);
    gl_FragColor = vec4(tint * luma * scan * fade * flicker, 1.0);
  }
`;

export function SurfaceScreen({ animate }: { animate: boolean }) {
  const path = getCameraPath();
  const group = useRef<Group>(null);
  const glass = useRef<MeshBasicMaterial>(null);
  const holo = useRef<ShaderMaterial>(null);
  const { size, camera } = useThree();
  const photo = useLoader(TextureLoader, profile.photo.src);
  photo.colorSpace = SRGBColorSpace;

  const { lines, base, u0 } = useMemo(() => {
    let u0 = 0;
    let best = Infinity;
    for (let i = 0; i < path.points.length; i++) {
      const d = Math.abs(path.points[i]!.z);
      if (d < best) {
        best = d;
        u0 = i / (path.points.length - 1);
      }
    }
    const arr: number[] = [];
    for (const [cx, cy, w, h] of RECTS) {
      const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [cx + (i! * w) / 2, cy + (j! * h) / 2]);
      for (let k = 0; k < 4; k++) {
        const a = c[k]!;
        const b = c[(k + 1) % 4]!;
        arr.push(a[0]!, a[1]!, 0, b[0]!, b[1]!, 0);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(arr, 3));
    return { lines: g, base: path.points[path.index(u0)]!.clone(), u0 };
  }, [path]);

  const uniforms = useMemo(
    () => ({
      map: { value: photo },
      tint: { value: new Vector3(0.37, 0.89, 1).multiplyScalar(1.1) },
      time: { value: 0 },
      imageAspect: { value: profile.photo.width / profile.photo.height },
    }),
    [photo],
  );

  // Before the dive, the window sits beside the hero text (or above it on narrow screens).
  const layout = useMemo(() => {
    const fov = (camera as { fov?: number }).fov ?? 58;
    const dist = path.points[0]!.distanceTo(base);
    const halfH = dist * Math.tan((fov * Math.PI) / 360);
    const halfW = halfH * (size.width / size.height);
    if (size.width > 900) {
      const s = Math.min(1, (halfW * 0.78) / 18);
      return { x: halfW * 0.36, y: 0, s };
    }
    return { x: 0, y: halfH * 0.5, s: Math.min(1, (halfW * 1.5) / 18) };
  }, [camera, size, path, base]);

  const active = useActiveRange(group, 0, u0 + 0.04);
  const offset = useMemo(() => new Vector3(), []);

  useFrame(({ clock }) => {
    if (!active.current || !group.current) return;
    const f = smoothstep(rig.u / (u0 * 0.75));
    group.current.position.copy(base).add(offset.set(layout.x * (1 - f), layout.y * (1 - f), 0));
    group.current.scale.setScalar(layout.s + (1 - layout.s) * f);
    if (!animate) return;
    const t = clock.getElapsedTime();
    if (holo.current) holo.current.uniforms.time!.value = t;
    if (glass.current) glass.current.opacity = 0.04 + Math.sin(t * 1.5) * 0.015;
  });

  return (
    <group ref={group} position={base}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={colors.cyan} transparent opacity={0.9} />
      </lineSegments>
      <mesh>
        <planeGeometry args={[18, 11]} />
        <meshBasicMaterial ref={glass} color={colors.cyan} transparent opacity={0.05} side={DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[4.7, -0.5, 0.25]}>
        <planeGeometry args={[5.6, 7]} />
        <shaderMaterial
          ref={holo}
          uniforms={uniforms}
          vertexShader={hologramVertex}
          fragmentShader={hologramFragment}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          side={DoubleSide}
        />
      </mesh>
    </group>
  );
}
