/** Runs a fragment shader over a canvas. Uniform values may be numbers or arrays of 2 to 4 numbers. */
export type Uniforms = Record<string, number | number[]>;
const HEAD = "#version 300 es\nprecision highp float;\nuniform vec2 uRes; uniform float uTime; uniform vec4 uMouse; out vec4 outColor;\n";
export function createShader(canvas: HTMLCanvasElement, frag: string) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
  if (!gl) throw new Error("WebGL 2 is not available in this browser.");
  const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? "Shader error"); return s; };
  const p = gl.createProgram(), vs = make(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.0-1.0,0.0,1.0); }"), fs = make(gl.FRAGMENT_SHADER, HEAD + frag);
  gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p); gl.useProgram(p); const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const loc = new Map<string, WebGLUniformLocation | null>(), at = (n: string) => { if (!loc.has(n)) loc.set(n, gl.getUniformLocation(p, n)); return loc.get(n)!; };
  return {
    gl,
    draw(u: Uniforms, time = 0, mouse: number[] = [0, 0, 0, 0]) {
      if (gl.isContextLost()) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(at("uRes"), canvas.width, canvas.height); gl.uniform1f(at("uTime"), time); gl.uniform4f(at("uMouse"), mouse[0], mouse[1], mouse[2], mouse[3]);
      for (const k in u) { const v = u[k]; if (typeof v === "number") gl.uniform1f(at(k), v); else if (v.length === 2) gl.uniform2fv(at(k), v); else if (v.length === 3) gl.uniform3fv(at(k), v); else gl.uniform4fv(at(k), v); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() { gl.deleteProgram(p); gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteVertexArray(vao); setTimeout(() => { if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext(); }, 100); },
  };
}
export type ShaderRunner = ReturnType<typeof createShader>;
/** Matches the drawing buffer to the element, capped for speed. Returns true when it changed. */
export function fit(c: HTMLCanvasElement, maxDpr = 1.5) { const r = c.getBoundingClientRect(), d = Math.min(maxDpr, devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d)); if (c.width === w && c.height === h) return false; c.width = w; c.height = h; return true; }
