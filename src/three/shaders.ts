/** Small GLSL programs for the site's aurora energy core. */

export const coreVertexShader = /* glsl */ `
  precision mediump float;

  varying vec2 vUv;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 p = position;
    float ripple = sin(p.x * 9.0 + uTime * 1.6) * sin(p.y * 9.0 - uTime * 1.2) * 0.018;
    p.z += ripple;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const coreFragmentShader = /* glsl */ `
  precision mediump float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  void main() {
    vec2 p = vUv - 0.5;
    float radius = length(p);
    float angle = atan(p.y, p.x);

    float swirl = sin(angle * 5.0 - uTime * 1.35 + radius * 16.0) * 0.5 + 0.5;
    float filaments = smoothstep(0.42, 0.92, sin(radius * 34.0 - uTime * 2.2 + swirl * 2.0) * 0.5 + 0.5);
    float core = smoothstep(0.5, 0.02, radius);
    float halo = smoothstep(0.52, 0.34, radius) * 0.5;
    float pulse = 0.78 + 0.22 * sin(uTime * 1.7);

    vec3 color = mix(uColorA, uColorB, swirl);
    color += vec3(0.28, 0.2, 0.42) * filaments;

    float alpha = (core * 0.68 + halo * 0.32 + filaments * core * 0.26) * pulse;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.94));
  }
`;
