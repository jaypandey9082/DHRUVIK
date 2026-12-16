/**
 * Scene constants and timeline maths. Framework-free (no React) so it can be reused by
 * offline renders (poster) and unit checks.
 */
import type { Align, NodeId } from "@/lib/story";

export const COLORS = {
  cream: "#F8F7F3",
  ink: "#141414",
  stage: "#16161A",
  stage2: "#26262C",
  orange: "#FF7A45",
  orangeDeep: "#E8572A",
  onStage: "#F3F1EC",
  /** Particle grey on the cream page (normal blending). */
  greyOnLight: "#8E8A82",
  /** Particle grey on the stage (additive blending). */
  greyOnDark: "#7C7872",
  /** Fragment card greys on cream. */
  fragA: "#E4E1DA",
  fragB: "#D3CFC6",
  fragC: "#EEECE7",
  /** Node cards on the stage. */
  node: "#2C2C33",
  core: "#1C1C21",
} as const;

export type SceneNode = {
  id: NodeId;
  label: string;
  /** Position in network space (units; the graph spans roughly x -3..3, y -2..2). */
  pos: [number, number, number];
  /** Extra nodes are hidden until the visitor picks them in the configurator. */
  extra: boolean;
};

/**
 * The 8 core nodes read as "a whole business system" (sales, ops, finance, product, content), with
 * the AI agent as the hub. Extras appear only when a visitor picks them (configurator / problem
 * picker). Positions are spaced so the DOM labels (drawn 0.42 below each node) never overlap at
 * 1440x900 or in the compact configurator framing.
 */
export const NODES: readonly SceneNode[] = [
  // core: the thread runs left to right as a wave (lead -> whatsapp -> AI agent -> CRM -> app ->
  // dashboard), so it never runs down through a label; content and finance sit above it
  { id: "lead", label: "Leads", pos: [-3.1, 0.25, 0.2], extra: false },
  { id: "whatsapp", label: "WhatsApp", pos: [-1.9, 1.35, -0.35], extra: false },
  { id: "ai-agent", label: "AI agent", pos: [-0.55, 0.7, 0.4], extra: false },
  { id: "crm", label: "CRM", pos: [0.6, -0.55, 0.35], extra: false },
  { id: "app", label: "App", pos: [1.6, 0.3, 0.3], extra: false },
  { id: "dashboard", label: "Dashboard", pos: [2.6, -0.85, 0.5], extra: false },
  { id: "content", label: "Content", pos: [0.75, 1.7, -0.3], extra: false },
  { id: "invoice", label: "Finance", pos: [2.7, 1.3, 0.1], extra: false },
  // extras
  { id: "booking", label: "Booking", pos: [-2.65, -1.25, 0.3], extra: true },
  { id: "sheet", label: "Sheet", pos: [-1.0, -1.5, -0.4], extra: true },
  { id: "email", label: "Email", pos: [1.5, -1.65, -0.35], extra: true },
  { id: "analytics", label: "Analytics", pos: [3.05, -1.8, -0.3], extra: true },
];

export const NODE_INDEX: Record<NodeId, number> = NODES.reduce(
  (acc, n, i) => {
    acc[n.id] = i;
    return acc;
  },
  {} as Record<NodeId, number>,
);

export const EDGES: ReadonlyArray<[NodeId, NodeId]> = [
  // core (the thread runs along the first five)
  ["lead", "whatsapp"],
  ["whatsapp", "ai-agent"],
  ["ai-agent", "crm"],
  ["crm", "app"],
  ["app", "dashboard"],
  ["lead", "crm"],
  ["whatsapp", "content"],
  ["ai-agent", "content"],
  ["ai-agent", "invoice"],
  ["app", "invoice"],
  // extras (drawn only when picked)
  ["booking", "lead"],
  ["booking", "crm"],
  ["sheet", "crm"],
  ["sheet", "booking"],
  ["email", "crm"],
  ["email", "dashboard"],
  ["analytics", "dashboard"],
  ["analytics", "app"],
];

/** The orange data thread: lead -> whatsapp -> AI agent -> CRM -> app -> dashboard. */
export const THREAD_PATH: readonly NodeId[] = ["lead", "whatsapp", "ai-agent", "crm", "app", "dashboard"];

/** Core (dormant engine) position in hero and in the network. */
export const CORE_HERO: [number, number, number] = [0, 0, 0];
export const CORE_NET: [number, number, number] = [0, 0.6, -0.65];

export const CAMERA = { fov: 35, z: 10 } as const;

export const PARTICLES = { high: 9000, low: 3000 } as const;

// ---------- timeline ----------

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export type Weights = {
  /** chaos -> network */
  net: number;
  /** network -> D mark */
  logo: number;
  /** thread draw progress 0..1 */
  thread: number;
  /** thread visibility */
  threadAlpha: number;
  /** camera dive weight */
  dive: number;
  /** glass dashboard layer */
  glass: number;
  /** idle wobble amount (settles in operate) */
  wobble: number;
  /** node label opacity */
  labels: number;
};

/** All scene weights as a pure function of the continuous timeline t (0..6). */
export function weightsAt(t: number): Weights {
  const logo = smoothstep(5.05, 5.6, t);
  const net = smoothstep(0.72, 1.35, t);
  return {
    net,
    logo,
    thread: smoothstep(2.0, 2.75, t),
    threadAlpha: smoothstep(1.95, 2.05, t) * (1 - smoothstep(4.95, 5.3, t)),
    dive: smoothstep(3.0, 3.14, t) * (1 - smoothstep(3.86, 4.0, t)),
    glass: smoothstep(4.05, 4.45, t) * (1 - smoothstep(4.9, 5.15, t)),
    wobble: 1 - 0.75 * smoothstep(4.0, 4.5, t),
    labels: smoothstep(1.1, 1.45, t) * (1 - smoothstep(4.9, 5.1, t)),
  };
}

/** Default horizontal framing per beat (sections can override with data-scene-align). */
export const DEFAULT_ALIGN: Record<string, Align> = {
  hero: "right",
  capture: "right",
  flow: "right",
  dive: "right",
  operate: "right",
  close: "center",
};

/** Fraction of the visible width the content shifts for left/right framing (landscape only). */
export const ALIGN_SHIFT = 0.22;

/**
 * Framing while a `[data-scene="configurator"]` section is in view (problem picker on the home page,
 * lead estimator on a service page). Landscape: a compact network in the right ~40%, beside the
 * picker (which takes ~60% on lg). Portrait: low in the viewport, under the picker cards.
 */
export const CFG_FRAME = {
  /** Fraction of the visible width the network shifts toward `data-scene-align` (default right). */
  shift: 0.285,
  /** Max extra scale on wide screens (on top of the aligned scale, ~0.8). */
  landscapeScale: 0.6,
  /** The network (with labels) never takes more than this fraction of the visible width. */
  widthFrac: 0.34,
  /** Network width in units, card and label margins included. */
  netWidth: 6.6,
  /** Vertical offset as a fraction of the visible height (+ = up). */
  landscapeY: 0.02,
  portraitScale: 0.92,
  /** Portrait: how far below centre the network sits, as a fraction of the visible height. */
  portraitY: 0.27,
} as const;

/** Scale that keeps the ~6.5 unit wide graph inside narrow (portrait) viewports. */
export function fitScale(aspect: number): number {
  return Math.min(1, Math.max(0.42, aspect / 1.25));
}

/** Deterministic PRNG (mulberry32) so layouts are stable and render-pure. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller gaussian from a uniform source. */
export function gauss(r: () => number): number {
  const u = Math.max(1e-6, r());
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
