/**
 * Builds the particle attributes: three target layouts (chaos cloud, network, logo) plus
 * per-particle seeds and node links. Every particle picks its category at random, so any
 * prefix of the buffers is a fair subset (used for setDrawRange on low quality).
 */
import { sampleLogoPoints } from "../logoShape";
import { EDGES, NODES, NODE_INDEX, gauss, rng } from "./config";

export type ParticleData = {
  count: number;
  chaos: Float32Array; // xyz
  net: Float32Array; // xyz
  logo: Float32Array; // xyz
  seed: Float32Array; // vec4: delay, size, orange roll, phase
  link: Float32Array; // vec2: node index a, node index b (-1 = ambient dust)
  accent: Float32Array; // 1 = logo accent (star)
};

export function buildParticleData(count: number, seed = 11): ParticleData {
  const r = rng(seed);
  const chaos = new Float32Array(count * 3);
  const net = new Float32Array(count * 3);
  const seedA = new Float32Array(count * 4);
  const link = new Float32Array(count * 2);
  const logo = sampleLogoPoints(count, seed + 1);

  for (let i = 0; i < count; i++) {
    // --- chaos: a calm, flattened shell around the core, with a soft outer halo
    const halo = r() < 0.18;
    const radius = halo ? 2.6 + r() * 2.2 : 1.25 + Math.pow(r(), 0.7) * 1.9;
    const theta = r() * Math.PI * 2;
    const phi = Math.acos(r() * 2 - 1);
    chaos[i * 3] = Math.sin(phi) * Math.cos(theta) * radius * 1.35;
    chaos[i * 3 + 1] = Math.cos(phi) * radius * 0.92;
    chaos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius * 0.75;

    // --- network
    const roll = r();
    let x = 0;
    let y = 0;
    let z = 0;
    let a = -1;
    let b = -1;
    if (roll < 0.56) {
      // along an edge
      const [ea, eb] = EDGES[Math.floor(r() * EDGES.length)];
      a = NODE_INDEX[ea];
      b = NODE_INDEX[eb];
      const pa = NODES[a].pos;
      const pb = NODES[b].pos;
      const t = r();
      const j = 0.035;
      x = pa[0] + (pb[0] - pa[0]) * t + gauss(r) * j;
      y = pa[1] + (pb[1] - pa[1]) * t + gauss(r) * j;
      z = pa[2] + (pb[2] - pa[2]) * t + gauss(r) * j;
    } else if (roll < 0.86) {
      // around a node
      a = b = Math.floor(r() * NODES.length);
      const p = NODES[a].pos;
      const s = 0.26;
      x = p[0] + gauss(r) * s;
      y = p[1] + gauss(r) * s;
      z = p[2] + gauss(r) * s * 0.6;
    } else {
      // ambient dust
      x = (r() * 2 - 1) * 5.4;
      y = (r() * 2 - 1) * 3.1;
      z = -2.2 + r() * 3.0;
    }
    net[i * 3] = x;
    net[i * 3 + 1] = y;
    net[i * 3 + 2] = z;
    link[i * 2] = a;
    link[i * 2 + 1] = b;

    seedA[i * 4] = r(); // morph delay
    seedA[i * 4 + 1] = r(); // size
    seedA[i * 4 + 2] = r(); // orange roll
    seedA[i * 4 + 3] = r(); // phase
  }

  return { count, chaos, net, logo: logo.positions, seed: seedA, link, accent: logo.accent };
}
