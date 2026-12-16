/**
 * story.ts: a tiny, framework-free mutable store shared by the DOM and the 3D scene.
 *
 * Per-frame values (progress, beatProgress, t, pointer) are plain mutable fields.
 * Nothing re-renders when they change: the scene reads them inside `useFrame`.
 * Rare, discrete changes (system picked in the configurator, beat change, canvas ready,
 * quality drop) are announced with `emit(event)` so listeners can react.
 */

export type Beat = "hero" | "capture" | "flow" | "dive" | "operate" | "close";
export const BEATS: readonly Beat[] = ["hero", "capture", "flow", "dive", "operate", "close"];

export type NodeId =
  | "lead"
  | "whatsapp"
  | "crm"
  | "invoice"
  | "dashboard"
  | "booking"
  | "sheet"
  | "email"
  | "ai-agent"
  | "analytics"
  | "app"
  | "content";

export const NODE_IDS: readonly NodeId[] = [
  "lead",
  "whatsapp",
  "crm",
  "invoice",
  "dashboard",
  "booking",
  "sheet",
  "email",
  "ai-agent",
  "analytics",
  "app",
  "content",
];

export type Quality = "high" | "low";
export type Tone = "light" | "dark";
/** Horizontal framing of the 3D content, set per section with `data-scene-align`. */
export type Align = "left" | "center" | "right";

export type StoryEvent = "system" | "beat" | "canvasReady" | "quality" | "tone";

export const story = {
  /** 0..1 over the whole document scroll. */
  progress: 0,
  /** Active `[data-beat]` section. */
  beat: "hero" as Beat,
  /** 0..1 inside the active beat section. */
  beatProgress: 0,
  /** Continuous timeline: beat index + beatProgress (hero 0..1, capture 1..2, ... close 5..6). */
  t: 0,
  /** Light (cream page) or dark (charcoal stage) behind the canvas. From `data-tone` or a per-beat default. */
  tone: "light" as Tone,
  /** Where the 3D content should sit horizontally for the active section. */
  align: "right" as Align,
  /**
   * False while the page is between story sections (e.g. services, FAQ): the canvas fades out and
   * stops rendering until the next beat or the configurator comes into view.
   */
  inStory: true,
  /**
   * True while any `[data-scene="configurator"]` section is in view (the home page's `#problems`
   * picker, or `#build-your-system` on a page that mounts <SceneRoot />). Independent of `beat`.
   */
  configuratorActive: false,
  /** Node ids framed one by one during the dive beat (override with `data-dive-nodes="a,b,c"`). */
  diveNodes: ["invoice", "ai-agent", "dashboard"] as NodeId[],
  /** Index into diveNodes currently framed (0..diveNodes.length-1). */
  diveIndex: 0,
  /**
   * Pointer in normalised device coords (-1..1, y up). `active` = pointer over the page recently.
   * `speed` is 0..1 at the last move, `time` its performance.now() timestamp (speed decays from there).
   */
  pointer: { x: 0, y: 0, active: false, speed: 0, time: 0 },
  /** Last tap/click (NDC) and its timestamp in ms (performance.now()). */
  tap: { x: 0, y: 0, time: -1e9 },
  /** Nodes highlighted by the problem picker / configurator (via setSystem). */
  system: { industry: null as string | null, nodes: [] as string[] },
  quality: "high" as Quality,
  /** True once the WebGL canvas drew its first frames. */
  /** Close section's top edge as a fraction of viewport height (updated while in the close beat). */
  closeTop: 0,
  canvasReady: false,
};

export type Story = typeof story;

type Listener = (event: StoryEvent) => void;
const listeners = new Set<Listener>();

/** Listen to discrete story events. Returns an unsubscribe function. */
export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Announce a discrete change. Do not call per frame. */
export function emit(event: StoryEvent): void {
  listeners.forEach((fn) => fn(event));
}

/**
 * Called by the configurator when a visitor builds their system.
 * `nodes` are ids from NODE_IDS; unknown ids are ignored.
 */
export function setSystem(industry: string | null, nodes: string[]): void {
  const valid = nodes.filter((n): n is NodeId => (NODE_IDS as readonly string[]).includes(n));
  story.system = { industry, nodes: Array.from(new Set(valid)) };
  emit("system");
}

export function setQuality(quality: Quality): void {
  if (story.quality === quality) return;
  story.quality = quality;
  emit("quality");
}

export function beatIndex(beat: Beat): number {
  return BEATS.indexOf(beat);
}
