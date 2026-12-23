import type { Demo } from "./demo";
/** Each demonstration is its own chunk. */
export const load: Record<string, () => Promise<{ default: Demo }>> = {
  particles: () => import("./demos/particles"), "perlin-noise": () => import("./demos/perlin-noise"), terrain: () => import("./demos/terrain"), mandelbrot: () => import("./demos/mandelbrot"), julia: () => import("./demos/julia"), "ray-marching": () => import("./demos/ray-marching"), sdf: () => import("./demos/sdf"), boids: () => import("./demos/boids"), gravity: () => import("./demos/gravity"), springs: () => import("./demos/springs"), cloth: () => import("./demos/cloth"), fluid: () => import("./demos/fluid"), "cellular-automata": () => import("./demos/cellular-automata"), voronoi: () => import("./demos/voronoi"), bezier: () => import("./demos/bezier"), surfaces: () => import("./demos/surfaces"), "rigid-bodies": () => import("./demos/rigid-bodies"),
};
