/** Consistent-hashing ring (FNV-1a + virtual nodes) for the distributed systems lab. */

export interface RingAssignment {
  ring: { hash: number; node: string; virtual: number }[];
  assignment: Record<string, string>;
  counts: Record<string, number>;
}

export const RING_NODES = ["node-1", "node-2", "node-3", "node-4", "node-5", "node-6"];

export function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  // Avalanche mix (Murmur3 fmix32) so similar short strings like "key-01" and
  // "key-02" spread around the ring instead of landing in the same bucket.
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

export const DEFAULT_KEYS = Array.from({ length: 24 }, (_, i) => `key-${String(i + 1).padStart(2, "0")}`);

export function buildRing(nodes: string[], virtualNodes = 8): RingAssignment {
  const ring: { hash: number; node: string; virtual: number }[] = [];
  for (const node of nodes) {
    for (let v = 0; v < virtualNodes; v++) {
      ring.push({ hash: fnv1a(`${node}#${v}`), node, virtual: v });
    }
  }
  ring.sort((a, b) => a.hash - b.hash || a.node.localeCompare(b.node) || a.virtual - b.virtual);

  const counts: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]));
  const assignment: Record<string, string> = {};
  for (const key of DEFAULT_KEYS) {
    const h = fnv1a(key);
    const owner = ring.find((entry) => entry.hash >= h) ?? ring[0];
    if (!owner) continue;
    assignment[key] = owner.node;
    counts[owner.node] = (counts[owner.node] ?? 0) + 1;
  }
  return { ring, assignment, counts };
}

/** Returns the keys whose owner changed after adding or removing a node. */
export function movedKeys(before: RingAssignment, after: RingAssignment): { key: string; from: string; to: string }[] {
  const moved: { key: string; from: string; to: string }[] = [];
  for (const key of DEFAULT_KEYS) {
    const from = before.assignment[key];
    const to = after.assignment[key];
    if (from && to && from !== to) moved.push({ key, from, to });
  }
  return moved;
}

export function ringHashToPercent(hash: number): number {
  return (hash / 0xffffffff) * 100;
}
