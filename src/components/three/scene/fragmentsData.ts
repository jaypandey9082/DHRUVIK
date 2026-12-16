/**
 * Hero "fragments" (rounded cards floating around the core) and where each one goes in the
 * network. Fragments 0..NODES.length-1 (12: 8 core + 4 extras) become the node cards; the rest
 * fly into their nearest core node and shrink away ("snap into the system"). Hero poses depend
 * only on the fragment index and the seed, never on the node layout, so the hero (and its
 * poster) stay the same when nodes move.
 */
import { NODES, rng } from "./config";

export type FragmentKind = "card" | "chip" | "square" | "bar";

export type Fragment = {
  kind: FragmentKind;
  hero: [number, number, number];
  heroRot: [number, number, number];
  /** x/y scale in hero (geometry is a 1 x 1 x 0.07 rounded box). */
  heroScale: [number, number];
  /** Node index this fragment snaps to. */
  node: number;
  /** True when the fragment becomes the node card (else it merges and vanishes). */
  isNode: boolean;
  /** Orange accent fragment (hero only). */
  accent: boolean;
  /** 0..1 grey shade pick. */
  shade: number;
  delay: number;
  phase: number;
};

const SHAPES: Record<FragmentKind, [number, number]> = {
  card: [1.0, 0.64],
  chip: [0.66, 0.22],
  square: [0.44, 0.44],
  bar: [0.86, 0.34],
};
const KINDS: FragmentKind[] = ["card", "chip", "square", "bar", "card", "square", "chip"];

export const FRAGMENT_COUNT = 30;
if (FRAGMENT_COUNT < NODES.length) throw new Error("FRAGMENT_COUNT must cover every node card");
export const NODE_CARD_SCALE: [number, number] = [0.44, 0.44];

export function buildFragments(seed = 5): Fragment[] {
  const r = rng(seed);
  const out: Fragment[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < FRAGMENT_COUNT; i++) {
    const kind = KINDS[i % KINDS.length];
    const angle = i * golden + 0.4;
    const radius = 1.55 + r() * 1.35;
    let x = Math.cos(angle) * radius * 1.3;
    let y = Math.sin(angle) * radius * 0.85;
    const z = -1.3 + r() * 2.1;
    // keep the space just in front of the core clear
    if (z > -0.2 && Math.abs(x) < 1.0 && Math.abs(y) < 0.9) {
      x *= 1.7;
      y *= 1.5;
    }
    const s = 0.55 + r() * 0.4;
    const [w, h] = SHAPES[kind];

    let node = i % NODES.length;
    const isNode = i < NODES.length;
    if (!isNode) {
      // nearest default (non-extra) node in xy
      let best = 0;
      let bestD = Infinity;
      NODES.forEach((n, k) => {
        if (n.extra) return;
        const d = (n.pos[0] - x * 1.1) ** 2 + (n.pos[1] - y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      });
      node = best;
    }

    out.push({
      kind,
      hero: [x, y, z],
      heroRot: [(r() - 0.5) * 0.9, (r() - 0.5) * 1.1, (r() - 0.5) * 0.7],
      heroScale: [w * s, h * s],
      node,
      isNode,
      // two orange accents in the hero cloud (never a node card, so they always merge away)
      accent: !isNode && (i === 13 || i === 22),
      shade: r(),
      delay: r(),
      phase: r() * Math.PI * 2,
    });
  }
  return out;
}
