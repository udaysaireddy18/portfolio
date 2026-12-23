export const coreVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vNoise;
  varying vec3 vLocal;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 p = position;
    float n = noise(position * 1.7 + vec3(0.0, uTime * 0.22, uTime * 0.08));
    p += normal * (n - 0.5) * uAmp;
    vNoise = n;
    vLocal = p;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const coreFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vNoise;
  varying vec3 vLocal;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.35);

    float band = 0.5 + 0.5 * sin(vNoise * 9.0 + vLocal.y * 3.2 + uTime * 0.55);
    float sweep = 0.5 + 0.5 * sin(vLocal.x * 2.6 - vLocal.y * 1.9 + uTime * 0.3);

    vec3 col = mix(uColorA, uColorB, smoothstep(0.15, 0.9, band));
    col = mix(col, uColorC, fresnel * 0.9);
    col += uColorB * sweep * 0.12;

    vec3 lightDir = normalize(vec3(0.45, 0.8, 0.55));
    vec3 h = normalize(lightDir + v);
    float spec = pow(max(dot(n, h), 0.0), 46.0);
    col += vec3(1.0) * spec * 0.9;

    gl_FragColor = vec4(col, 0.97);
  }
`;

export const particleVertexShader = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.25 + aSeed * 12.0) * 0.05;
    p.y += cos(uTime * 0.2 + aSeed * 9.0) * 0.05;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.6 + aSeed * 2.2) * (7.0 / -mv.z);
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 0.9 + aSeed * 30.0));
    gl_Position = projectionMatrix * mv;
  }
`;

export const particleFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(uColor, a * vAlpha * 0.85);
  }
`;
