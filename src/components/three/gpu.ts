import { DataTexture, FloatType, NearestFilter, RGBAFormat, ShaderMaterial, AdditiveBlending, type IUniform } from "three";
import { getCameraPath, SAMPLES } from "./path";

/**
 * GPU helpers: the camera path is uploaded once as a float texture (rows: point, side, up),
 * so particles can travel along it in the vertex shader with no per-frame CPU work.
 */
let pathTexture: DataTexture | null = null;

export function getPathTexture(): DataTexture {
  if (pathTexture) return pathTexture;
  const { points, sides, ups } = getCameraPath();
  const width = SAMPLES + 1;
  const data = new Float32Array(width * 3 * 4);
  [points, sides, ups].forEach((row, r) => {
    row.forEach((v, i) => {
      const o = (r * width + i) * 4;
      data[o] = v.x;
      data[o + 1] = v.y;
      data[o + 2] = v.z;
      data[o + 3] = 1;
    });
  });
  pathTexture = new DataTexture(data, width, 3, RGBAFormat, FloatType);
  pathTexture.minFilter = NearestFilter;
  pathTexture.magFilter = NearestFilter;
  pathTexture.needsUpdate = true;
  return pathTexture;
}

/** GLSL: sample the path texture at position u (0..1). */
export const pathGlsl = /* glsl */ `
  uniform sampler2D pathTex;
  const float PATH_W = ${(SAMPLES + 1).toFixed(1)};
  vec3 pathRow(float row, float u) {
    float x = (floor(clamp(u, 0.0, 1.0) * (PATH_W - 1.0) + 0.5) + 0.5) / PATH_W;
    return texture2D(pathTex, vec2(x, (row + 0.5) / 3.0)).xyz;
  }
  vec3 pathPlace(float u, float angle, float radius) {
    return pathRow(0.0, u) + pathRow(1.0, u) * cos(angle) * radius + pathRow(2.0, u) * sin(angle) * radius;
  }
`;

/** GLSL: perspective point size (same law as three's PointsMaterial). */
export const pointSizeGlsl = /* glsl */ `
  uniform float pointSize;
  uniform float pointScale;
  void setPoint(vec3 worldPos) {
    vec4 mv = viewMatrix * vec4(worldPos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = pointSize * pointScale / -mv.z;
  }
`;

/** Soft round dot, coloured by vColor. */
export const dotFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = a * a * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * a, a);
    #include <colorspace_fragment>
  }
`;

export function pointsMaterial(vertexShader: string, uniforms: Record<string, IUniform>): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { pointScale: { value: 400 }, time: { value: 0 }, ...uniforms },
    vertexShader,
    fragmentShader: dotFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}
