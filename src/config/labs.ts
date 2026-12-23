export type LabGroup = "engineering" | "ai" | "graphics";
export interface LabMeta { slug: string; title: string; blurb: string; group: LabGroup }
const g = (group: LabGroup, rows: [string, string, string][]): LabMeta[] => rows.map(([slug, title, blurb]) => ({ slug, title, blurb, group }));

export const labs: LabMeta[] = [
  ...g("engineering", [
    ["algorithms", "Algorithm visualizer", "Five sorts and a binary search, one comparison at a time, beside their pseudocode."],
    ["data-structures", "Data structure playground", "Insert, delete, search and traverse six structures and watch the pointers move."],
    ["graph-algorithms", "Graph algorithm laboratory", "Draw a weighted graph, then run BFS, DFS, Dijkstra or A* across it."],
    ["operating-system", "Operating system simulator", "A small desktop with a shell, files, a CPU scheduler, memory and paging."],
    ["computer-architecture", "Computer architecture simulator", "Step a CPU through fetch, decode and execute. Wire up logic gates."],
    ["database", "Database laboratory", "Real SQL on a private database in your browser, with joins, normal forms and rollback."],
    ["distributed-systems", "Distributed systems laboratory", "Kill a server and watch load balancing, replication and leader election respond."],
  ]),
  ...g("ai", [
    ["neural-network", "Neural network playground", "Train a network from scratch and watch its decision boundary form."],
    ["machine-learning", "Machine learning playground", "Place points, then fit regression, clusters, neighbours or a decision tree."],
    ["computer-vision", "Computer vision", "Hand tracking on your device. Hold up one to five fingers to travel to a dimension."],
    ["transformer", "Inside a transformer", "A 12,000-parameter model, small enough to see every step from token to prediction."],
    ["semantic-search", "Semantic search", "Ask for portfolio content in your own words."],
    ["recruiter", "Recruiter assistant", "Paste a job description and compare it with verified skills and project evidence."],
  ]),
  ...g("graphics", [
    ["particles", "Particle system", "Emitters, gravity, drag and a cursor that pushes."],
    ["perlin-noise", "Perlin noise", "Smooth randomness, layered octave by octave."],
    ["terrain", "Procedural terrain", "Noise read as height, then lit."],
    ["mandelbrot", "Mandelbrot set", "Zoom into the boundary of a one-line equation."],
    ["julia", "Julia sets", "Every point of the Mandelbrot plane has a set of its own."],
    ["ray-marching", "Ray marching", "Rendering a scene by asking how far away it is."],
    ["sdf", "Signed distance fields", "Shapes as functions, joined and subtracted."],
    ["boids", "Boids flocking", "Three local rules that add up to a flock."],
    ["gravity", "Gravity simulation", "N bodies pulling on one another, on the GPU where WebGPU is available."],
    ["springs", "Spring physics", "Hooke's law and damping. Drag the weight."],
    ["cloth", "Cloth simulation", "A grid of points that refuse to stretch. Cut it by dragging."],
    ["fluid", "Fluid-like flow", "Domain-warped noise that moves like ink."],
    ["cellular-automata", "Cellular automata", "Conway's Life. Draw your own cells."],
    ["voronoi", "Voronoi diagram", "Which seed is nearest? Ask every pixel."],
    ["bezier", "Bézier curves", "De Casteljau's construction, with handles to drag."],
    ["surfaces", "Mathematical surfaces", "Parametric surfaces, including the one this site is built around."],
    ["rigid-bodies", "Rigid bodies", "A stack of blocks in the Rapier physics engine. Knock it over."],
  ]),
];
export const labHref = (l: LabMeta) => (l.group === "engineering" ? `/engineering/${l.slug}` : `/labs/${l.group}/${l.slug}`);
