import { rng } from "@/lib/utils";
/** Leader election and majority commit, after Raft. Times are in ticks. */
export interface RNode { id: number; up: boolean; role: "follower" | "candidate" | "leader"; term: number; voted: number | null; votes: number[]; timer: number; log: string[]; commit: number }
export interface Msg { from: number; to: number; kind: "vote?" | "vote" | "beat" | "ack"; term: number; t: number; log?: string[]; commit?: number; ok?: boolean; len?: number }
export interface Cluster { nodes: RNode[]; msgs: Msg[]; tick: number; events: string[]; seed: number; beat: number; acks: Record<number, number> }
const FLIGHT = 14, BEAT = 34;
export function makeCluster(n = 5, seed = 7): Cluster { const r = rng(seed); return { nodes: Array.from({ length: n }, (_, id) => ({ id, up: true, role: "follower", term: 0, voted: null, votes: [], timer: 90 + Math.floor(r() * 110), log: [], commit: 0 })), msgs: [], tick: 0, events: ["Five nodes start as followers"], seed, beat: 0, acks: {} }; }
const lastTerm = (l: string[]) => Number(l.at(-1)?.split(":")[0] ?? 0);
export function stepCluster(c0: Cluster): Cluster {
  const c = structuredClone(c0), r = rng(c.seed * 7919 + c.tick), maj = Math.floor(c.nodes.length / 2) + 1, say = (s: string) => { c.events = [s, ...c.events].slice(0, 8); }, reset = (n: RNode) => { n.timer = 90 + Math.floor(r() * 110); };
  c.tick++; c.msgs.forEach((m) => m.t++); const arrived = c.msgs.filter((m) => m.t >= FLIGHT); c.msgs = c.msgs.filter((m) => m.t < FLIGHT);
  for (const m of arrived) {
    const n = c.nodes[m.to]; if (!n.up) continue;
    if (m.term > n.term) { n.term = m.term; n.role = "follower"; n.voted = null; n.votes = []; }
    if (m.kind === "vote?") { const fresh = lastTerm(m.log!) > lastTerm(n.log) || (lastTerm(m.log!) === lastTerm(n.log) && m.log!.length >= n.log.length), ok = m.term === n.term && (n.voted === null || n.voted === m.from) && fresh; if (ok) { n.voted = m.from; reset(n); } c.msgs.push({ from: n.id, to: m.from, kind: "vote", term: n.term, t: 0, ok }); }
    if (m.kind === "vote" && n.role === "candidate" && m.term === n.term && m.ok && !n.votes.includes(m.from)) { n.votes.push(m.from); if (n.votes.length >= maj) { n.role = "leader"; c.beat = 0; c.acks = { [n.id]: n.log.length }; say(`Node ${n.id + 1} wins term ${n.term} with ${n.votes.length} votes`); } }
    if (m.kind === "beat" && m.term === n.term) { n.role = "follower"; reset(n); n.log = [...m.log!]; n.commit = Math.min(m.commit!, n.log.length); c.msgs.push({ from: n.id, to: m.from, kind: "ack", term: n.term, t: 0, len: n.log.length }); }
    if (m.kind === "ack" && n.role === "leader" && m.term === n.term) { c.acks[m.from] = m.len!; for (let k = n.log.length; k > n.commit; k--) if (Number(n.log[k - 1].split(":")[0]) === n.term && c.nodes.filter((x) => (x.id === n.id ? n.log.length : (c.acks[x.id] ?? 0)) >= k).length >= maj) { n.commit = k; say(`Entry ${k} is stored on a majority, so it is committed`); break; } }
  }
  const lead = c.nodes.filter((n) => n.up && n.role === "leader").sort((a, b) => b.term - a.term)[0];
  if (lead) { if (c.beat-- <= 0) { c.beat = BEAT; c.nodes.forEach((n) => { if (n.id !== lead.id) c.msgs.push({ from: lead.id, to: n.id, kind: "beat", term: lead.term, t: 0, log: lead.log, commit: lead.commit }); }); } }
  for (const n of c.nodes) if (n.up && n.role !== "leader" && --n.timer <= 0) { n.role = "candidate"; n.term++; n.voted = n.id; n.votes = [n.id]; reset(n); say(`Node ${n.id + 1} hears no leader and stands for term ${n.term}`); c.nodes.forEach((o) => { if (o.id !== n.id) c.msgs.push({ from: n.id, to: o.id, kind: "vote?", term: n.term, t: 0, log: n.log }); }); }
  return c;
}
export const toggleNode = (c0: Cluster, id: number): Cluster => { const c = structuredClone(c0), n = c.nodes[id]; n.up = !n.up; n.role = "follower"; n.votes = []; n.timer = 140; c.events = [`Node ${id + 1} ${n.up ? "recovers and catches up from the leader" : "stops"}`, ...c.events].slice(0, 8); return c; };
export function propose(c0: Cluster, v: string): Cluster { const c = structuredClone(c0), l = c.nodes.filter((n) => n.up && n.role === "leader").sort((a, b) => b.term - a.term)[0]; if (!l) { c.events = ["No leader, so the write is refused", ...c.events].slice(0, 8); return c; } l.log.push(`${l.term}:${v}`); c.beat = 0; c.events = [`Leader appends ${v} and asks the others to store it`, ...c.events].slice(0, 8); return c; }

/** Token bucket: refills steadily, allows short bursts. */
export function tokenBucket(capacity: number, perSecond: number) { let tokens = capacity, last = 0; return (now: number) => { tokens = Math.min(capacity, tokens + ((now - last) / 1000) * perSecond); last = now; if (tokens >= 1) { tokens--; return true; } return false; }; }

/** A request's trip through limiter, cache, balancer, queue, server and database. */
export interface TConf { rate: number; servers: { up: boolean }[]; policy: "round-robin" | "least-busy"; cache: boolean; limit: boolean; service: number; keys: number }
export interface Req { id: number; key: number; age: number; stage: "in" | "queue" | "work" | "out"; server: number; hit: boolean; ok: boolean; t: number }
export interface Traffic { t: number; next: number; id: number; reqs: Req[]; rr: number; cache: number[]; stats: { served: number; hits: number; limited: number; failed: number; total: number; latency: number[] }; tokens: number }
export const makeTraffic = (): Traffic => ({ t: 0, next: 0, id: 1, reqs: [], rr: 0, cache: [], stats: { served: 0, hits: 0, limited: 0, failed: 0, total: 0, latency: [] }, tokens: 6 });
export const queueOf = (s: Traffic, i: number) => s.reqs.filter((r) => r.server === i && r.stage === "queue");
export function stepTraffic(s0: Traffic, c: TConf, dt: number): Traffic {
  const s: Traffic = { ...s0, reqs: s0.reqs.map((r) => ({ ...r, age: r.age + dt, t: r.t + dt })), cache: [...s0.cache], stats: { ...s0.stats, latency: s0.stats.latency }, t: s0.t + dt };
  s.tokens = Math.min(6, s.tokens + dt * 5); s.next -= dt;
  const done = (r: Req, ok: boolean) => { r.stage = "out"; r.ok = ok; r.t = 0; if (ok) { s.stats.served++; s.stats.latency = [...s.stats.latency, r.age].slice(-60); } else s.stats.failed++; };
  const route = (r: Req) => { const up = c.servers.map((_, i) => i).filter((i) => c.servers[i].up); if (!up.length) return done(r, false); if (c.policy === "round-robin") r.server = up[s.rr++ % up.length]; else r.server = up.reduce((a, b) => (s.reqs.filter((x) => x.server === b && x.stage !== "out").length < s.reqs.filter((x) => x.server === a && x.stage !== "out").length ? b : a)); if (queueOf(s, r.server).length >= 8) { done(r, false); return; } r.stage = "queue"; r.t = 0; };
  if (s.next <= 0) { s.next = 1 / c.rate; s.stats.total++; const id = s.id++, key = Math.floor(rng(id * 13)() ** 2 * c.keys); if (c.limit && s.tokens < 1) { s.stats.limited++; } else { if (c.limit) s.tokens--; s.reqs.push({ id, key, age: 0, t: 0, stage: "in", server: -1, hit: false, ok: false }); } }
  for (const r of s.reqs) {
    if (r.stage === "in" && r.t > 0.35) { if (c.cache && s.cache.includes(r.key)) { r.hit = true; s.stats.hits++; done(r, true); } else route(r); }
    else if ((r.stage === "queue" || r.stage === "work") && !c.servers[r.server].up) route(r);
    else if (r.stage === "work" && r.t > c.service * (r.server === 0 ? 1.8 : 1)) { if (c.cache) s.cache = [r.key, ...s.cache.filter((k) => k !== r.key)].slice(0, 4); done(r, true); }
  }
  c.servers.forEach((v, i) => { if (v.up && !s.reqs.some((r) => r.server === i && r.stage === "work")) { const q = queueOf(s, i)[0]; if (q) { q.stage = "work"; q.t = 0; } } });
  s.reqs = s.reqs.filter((r) => r.stage !== "out" || r.t < 0.5); return s;
}
