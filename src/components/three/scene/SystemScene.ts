/**
 * SystemScene: the whole "from chaos to one system" scene as plain three.js objects.
 *
 * React (R3F) mounts `root` with <primitive> and calls `update()` from useFrame. Keeping the scene
 * imperative means zero React work per frame, few draw calls (~12), and the exact same scene can be
 * rendered offline (poster). All motion is damped toward targets derived from the story timeline.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Align, Beat, NodeId, Quality, Tone } from "@/lib/story";
import {
  ALIGN_SHIFT,
  CAMERA,
  CFG_FRAME,
  COLORS,
  CORE_HERO,
  CORE_NET,
  EDGES,
  NODES,
  NODE_INDEX,
  PARTICLES,
  THREAD_PATH,
  fitScale,
  smoothstep,
  weightsAt,
  type Weights,
} from "./config";
import { buildFragments, NODE_CARD_SCALE, type Fragment } from "./fragmentsData";
import { buildParticleData } from "./particlesData";
import {
  createHaloMaterial,
  createParticleMaterial,
  createShadowMaterial,
  createThreadMaterial,
} from "./materials";

const damp = THREE.MathUtils.damp;
const N = NODES.length;

/** The subset of `story` the scene reads each frame (a plain object works too, e.g. offline). */
export type SceneInput = {
  t: number;
  beat: Beat;
  beatProgress: number;
  tone: Tone;
  align: Align;
  configuratorActive: boolean;
  diveNodes: NodeId[];
  pointer: { x: number; y: number; active: boolean; speed: number; time: number };
  tap: { x: number; y: number; time: number };
  closeTop?: number;
};

type W = Weights & { dark: number; operate: number; alignX: number; heroY: number; fit: number; scale: number };

export class SystemScene {
  readonly root = new THREE.Group();
  /** Network content (scaled / offset for framing). */
  readonly content = new THREE.Group();
  /** Damped weights, readable by the React layer (labels). */
  readonly w: W;
  /** Damped per-node visibility and highlight (0..1). */
  readonly nodeVis = new Float32Array(N);
  readonly nodeHi = new Float32Array(N);
  /** Whether a selection exists (configurator). */
  hasSel = 0;

  private quality: Quality;
  private time = 0;
  private readonly particleCount: number;

  private readonly particles: THREE.Points;
  private readonly pMat: ReturnType<typeof createParticleMaterial>;
  private readonly frags: Fragment[];
  private readonly fragMesh: THREE.InstancedMesh;
  private readonly fragProgress: Float32Array;
  private readonly core: THREE.Mesh;
  private framed = false;
  private readonly coreMat: THREE.MeshStandardMaterial;
  private readonly coreGlow: THREE.Points;
  private readonly coreGlowMat: THREE.ShaderMaterial;
  private readonly shadow: THREE.Mesh;
  private readonly shadowMat: THREE.ShaderMaterial;
  private readonly edges: THREE.LineSegments;
  private readonly edgeColors: THREE.BufferAttribute;
  private readonly thread: THREE.Mesh;
  private readonly threadHalo: THREE.Mesh;
  private readonly threadMat: THREE.ShaderMaterial;
  private readonly threadHaloMat: THREE.ShaderMaterial;
  private readonly curve: THREE.CatmullRomCurve3;
  private readonly pulses: THREE.Points;
  private readonly pulseMat: THREE.ShaderMaterial;
  private readonly pulsePos: THREE.BufferAttribute;
  private readonly glass: THREE.Group;
  private readonly glassMat: THREE.MeshPhysicalMaterial;
  private readonly glassLineMat: THREE.LineBasicMaterial;
  private readonly bars: THREE.InstancedMesh;
  private readonly barMat: THREE.MeshBasicMaterial;

  private readonly visTarget = new Float32Array(N);
  private readonly hiTarget = new Float32Array(N);
  private hasSelTarget = 0;

  private readonly camPos = new THREE.Vector3(0, 0, CAMERA.z);
  private readonly camLook = new THREE.Vector3();
  private readonly diveTarget = new THREE.Vector3();
  private readonly ripple = new THREE.Vector4(0, 0, 0, 99);
  private lastTap = -1e9;

  // scratch
  private readonly m4 = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly qHero = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v1 = new THREE.Vector3();
  private readonly v2 = new THREE.Vector3();
  private readonly v3 = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly c1 = new THREE.Color();
  private readonly c2 = new THREE.Color();
  private readonly cOrange = new THREE.Color(COLORS.orange);
  private readonly cNodeDark = new THREE.Color("#33333B");
  private readonly cNodeLight = new THREE.Color("#E2DED6");
  private readonly cGreys = [new THREE.Color(COLORS.fragA), new THREE.Color(COLORS.fragB), new THREE.Color(COLORS.fragC)];
  private readonly cEdgeLight = new THREE.Color("#9A958C");
  private readonly cEdgeDark = new THREE.Color("#5E5A55");
  private readonly raycaster = new THREE.Raycaster();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  private readonly ndc = new THREE.Vector2();

  constructor(opts: { quality: Quality; maxParticles?: number }) {
    this.quality = opts.quality;
    this.particleCount = opts.maxParticles ?? PARTICLES.high;
    this.root.name = "dhruvik-system";
    this.root.add(this.content);

    const w0 = weightsAt(0);
    this.w = { ...w0, dark: 0, operate: 0, alignX: 0, heroY: 0, fit: 1, scale: 0.8 };
    NODES.forEach((n, i) => {
      this.visTarget[i] = n.extra ? 0 : 1;
      this.nodeVis[i] = this.visTarget[i];
    });

    // ---- lights (procedural, no HDR)
    const amb = new THREE.AmbientLight("#ffffff", 0.55);
    const hemi = new THREE.HemisphereLight("#FFF8EE", "#2A2622", 0.9);
    const key = new THREE.DirectionalLight("#FFF4E8", 2.1);
    key.position.set(4, 6, 8);
    const rim = new THREE.DirectionalLight("#E9ECF2", 0.7);
    rim.position.set(-6, -2, 3);
    this.root.add(amb, hemi, key, rim);

    // ---- particles
    const pd = buildParticleData(this.particleCount);
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pd.chaos, 3));
    pg.setAttribute("aNet", new THREE.BufferAttribute(pd.net, 3));
    pg.setAttribute("aLogo", new THREE.BufferAttribute(pd.logo, 3));
    pg.setAttribute("aSeed", new THREE.BufferAttribute(pd.seed, 4));
    pg.setAttribute("aLink", new THREE.BufferAttribute(pd.link, 2));
    pg.setAttribute("aAccent", new THREE.BufferAttribute(pd.accent, 1));
    this.pMat = createParticleMaterial();
    this.particles = new THREE.Points(pg, this.pMat);
    this.particles.frustumCulled = false;
    this.particles.renderOrder = 2;
    this.content.add(this.particles);

    // ---- fragments -> node cards (one instanced draw call)
    this.frags = buildFragments();
    this.fragProgress = new Float32Array(this.frags.length);
    const fg = new RoundedBoxGeometry(1, 1, 0.08, 3, 0.04);
    const fm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.62, metalness: 0.02 });
    this.fragMesh = new THREE.InstancedMesh(fg, fm, this.frags.length);
    this.fragMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.frags.forEach((_, i) => this.fragMesh.setColorAt(i, this.cGreys[0]));
    this.fragMesh.frustumCulled = false;
    this.content.add(this.fragMesh);

    // ---- core
    this.coreMat = new THREE.MeshStandardMaterial({
      color: COLORS.core,
      roughness: 0.5,
      metalness: 0.15,
      emissive: new THREE.Color(COLORS.orangeDeep),
      emissiveIntensity: 0,
    });
    this.core = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.15, 1.15, 5, 0.3), this.coreMat);
    this.core.rotation.set(0.42, 0.62, 0);
    this.content.add(this.core);

    this.coreGlowMat = createHaloMaterial(260);
    const cgg = new THREE.BufferGeometry();
    cgg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));
    cgg.setAttribute("aScale", new THREE.BufferAttribute(new Float32Array([1]), 1));
    this.coreGlow = new THREE.Points(cgg, this.coreGlowMat);
    this.coreGlow.frustumCulled = false;
    this.content.add(this.coreGlow);

    this.shadowMat = createShadowMaterial();
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.55), this.shadowMat);
    this.shadow.renderOrder = -1;
    this.content.add(this.shadow);

    // ---- edges (RGBA vertex colours, updated per frame: ~32 vertices)
    const ep = new Float32Array(EDGES.length * 6);
    EDGES.forEach(([a, b], i) => {
      ep.set(NODES[NODE_INDEX[a]].pos, i * 6);
      ep.set(NODES[NODE_INDEX[b]].pos, i * 6 + 3);
    });
    const eg = new THREE.BufferGeometry();
    eg.setAttribute("position", new THREE.BufferAttribute(ep, 3));
    this.edgeColors = new THREE.BufferAttribute(new Float32Array(EDGES.length * 8), 4);
    this.edgeColors.setUsage(THREE.DynamicDrawUsage);
    eg.setAttribute("color", this.edgeColors);
    this.edges = new THREE.LineSegments(
      eg,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
    );
    this.edges.frustumCulled = false;
    this.content.add(this.edges);

    // ---- orange data thread
    const pts = THREAD_PATH.map((id) => {
      const p = NODES[NODE_INDEX[id]].pos;
      return new THREE.Vector3(p[0], p[1], p[2] + 0.12);
    });
    this.curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    this.threadMat = createThreadMaterial(false);
    this.threadHaloMat = createThreadMaterial(true);
    this.thread = new THREE.Mesh(new THREE.TubeGeometry(this.curve, 360, 0.016, 6, false), this.threadMat);
    this.threadHalo = new THREE.Mesh(new THREE.TubeGeometry(this.curve, 240, 0.07, 8, false), this.threadHaloMat);
    this.thread.renderOrder = 3;
    this.threadHalo.renderOrder = 3;
    this.content.add(this.thread, this.threadHalo);

    this.pulseMat = createHaloMaterial(70);
    const pulseGeo = new THREE.BufferGeometry();
    this.pulsePos = new THREE.BufferAttribute(new Float32Array(4 * 3), 3);
    this.pulsePos.setUsage(THREE.DynamicDrawUsage);
    pulseGeo.setAttribute("position", this.pulsePos);
    pulseGeo.setAttribute("aScale", new THREE.BufferAttribute(new Float32Array([1, 0.8, 1, 0.8]), 1));
    this.pulses = new THREE.Points(pulseGeo, this.pulseMat);
    this.pulses.frustumCulled = false;
    this.pulses.renderOrder = 4;
    this.content.add(this.pulses);

    // ---- glass dashboard layer (operate)
    this.glass = new THREE.Group();
    const gw = 3.0;
    const gh = 1.85;
    const shape = roundedRect(gw, gh, 0.16);
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.onStage,
      transparent: true,
      opacity: 0,
      roughness: 0.18,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 8), this.glassMat);
    this.glassLineMat = new THREE.LineBasicMaterial({ color: COLORS.onStage, transparent: true, opacity: 0, depthWrite: false });
    const border = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(shape.getPoints(10)), this.glassLineMat);
    this.barMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false });
    this.bars = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), this.barMat, 8);
    const barCol = new THREE.Color(COLORS.onStage);
    for (let i = 0; i < 8; i++) this.bars.setColorAt(i, i === 6 ? this.cOrange : barCol);
    this.bars.frustumCulled = false;
    this.glass.add(glassMesh, border, this.bars);
    this.glass.position.set(0.9, -0.6, 1.7);
    this.glass.rotation.set(-0.1, -0.3, 0.015);
    this.glass.scale.setScalar(0.78);
    this.glass.renderOrder = 5;
    this.content.add(this.glass);

    this.setQuality(opts.quality);
  }

  setQuality(q: Quality) {
    this.quality = q;
    const n = q === "high" ? this.particleCount : Math.min(this.particleCount, PARTICLES.low);
    this.particles.geometry.setDrawRange(0, n);
  }

  /** Swap the closing mark (e.g. once the real logo points are loaded). Must match the particle count. */
  setLogo(sample: { positions: Float32Array; accent: Float32Array }) {
    const g = this.particles.geometry;
    if (sample.accent.length !== this.particleCount) return;
    g.setAttribute("aLogo", new THREE.BufferAttribute(sample.positions, 3));
    g.setAttribute("aAccent", new THREE.BufferAttribute(sample.accent, 1));
  }

  get count() {
    return this.particleCount;
  }

  /** Highlight the nodes a visitor picked (ids from NODE_IDS). Empty = default network. */
  setSelection(ids: readonly string[]) {
    const sel = new Set(ids);
    this.hasSelTarget = sel.size > 0 ? 1 : 0;
    NODES.forEach((n, i) => {
      const on = sel.has(n.id);
      this.hiTarget[i] = on ? 1 : 0;
      this.visTarget[i] = n.extra ? (on ? 1 : 0) : 1;
    });
  }

  /** World position of a node (after framing). */
  nodeWorld(i: number, target: THREE.Vector3) {
    const p = NODES[i].pos;
    return this.content.localToWorld(target.set(p[0], p[1], p[2]));
  }

  /** Advance everything by dt seconds. `pixelRatio` keeps point sizes stable across DPR changes. */
  update(input: SceneInput, camera: THREE.PerspectiveCamera, dt: number, pixelRatio: number, now: number) {
    dt = Math.min(dt, 1 / 20);
    this.time += dt;
    const w = this.w;
    const tEff = input.configuratorActive ? 4.5 : input.t;
    const target = weightsAt(tEff);

    // ---- damp weights
    const L = 2.6;
    w.net = damp(w.net, target.net, L, dt);
    w.logo = damp(w.logo, target.logo, L, dt);
    w.thread = damp(w.thread, target.thread, 3.2, dt);
    w.threadAlpha = damp(w.threadAlpha, target.threadAlpha, 4, dt);
    w.dive = damp(w.dive, target.dive, 2.4, dt);
    // the glass dashboard belongs to the operate beat; beside the picker it only reads as a stray bar
    w.glass = damp(w.glass, input.configuratorActive ? 0 : target.glass, 3, dt);
    w.wobble = damp(w.wobble, target.wobble, 2, dt);
    w.labels = damp(w.labels, target.labels, 4, dt);
    w.dark = damp(w.dark, input.tone === "dark" ? 1 : 0, 4.5, dt);
    const operateT = input.configuratorActive ? 1 : smoothstep(4.0, 4.4, tEff) * (1 - smoothstep(4.9, 5.2, tEff));
    w.operate = damp(w.operate, operateT, 2.4, dt);

    for (let i = 0; i < N; i++) {
      this.nodeVis[i] = damp(this.nodeVis[i], this.visTarget[i], 4, dt);
      this.nodeHi[i] = damp(this.nodeHi[i], this.hiTarget[i], 4, dt);
    }
    this.hasSel = damp(this.hasSel, this.hasSelTarget, 4, dt);

    // ---- framing: shift for left/right aligned sections (landscape), fit on portrait
    const aspect = camera.aspect || 1;
    const visH = 2 * CAMERA.z * Math.tan(THREE.MathUtils.degToRad(CAMERA.fov / 2));
    const visW = visH * aspect;
    const landscape = aspect >= 1.05;
    // configurator mode (any `[data-scene="configurator"]` section, e.g. #problems) has its own
    // framing and ignores the last story beat, which can be any beat (hero, operate...).
    const cfgOn = input.configuratorActive;
    // first frame: place the content at its framing target instead of sliding in from the centre
    const dmp = (from: number, to: number, rate: number) => (this.framed ? damp(from, to, rate, dt) : to);
    const dir = input.align === "right" ? 1 : input.align === "left" ? -1 : 0;
    const shift = cfgOn ? CFG_FRAME.shift : ALIGN_SHIFT;
    w.alignX = dmp(w.alignX, landscape ? dir * shift * visW : 0, 2.2);
    // portrait: hero and stage copy sit at the top of each section, so the graph fills the lower half;
    // in configurator mode the graph sits low (and the canvas is faded by <SceneRoot />) so the
    // picker cards stay readable
    const close = !cfgOn && input.beat === "close";
    const stage = !cfgOn && input.beat !== "hero" && input.beat !== "close";
    const portraitY = landscape
      ? 0
      : cfgOn
        ? -visH * CFG_FRAME.portraitY
        : input.beat === "hero"
          ? -visH * 0.35
          : stage
            ? -visH * 0.2
            : 0;
    // close: the mark sits in the space above the closing headline (section top + 23% of the
    // viewport) and scrolls with the section, so it never covers the footer
    const closeY = close ? (0.5 - ((input.closeTop ?? 0) + 0.23)) * visH - portraitY : 0;
    const cfgY = cfgOn && landscape ? visH * CFG_FRAME.landscapeY : 0;
    // track scroll tightly in the close beat (the mark should feel attached to the page)
    w.heroY = dmp(w.heroY, portraitY + closeY + cfgY, close ? 14 : 2.2);
    w.fit = dmp(w.fit, fitScale(aspect), 3);
    const aligned = landscape && dir !== 0;
    const sTarget = aligned ? THREE.MathUtils.lerp(0.74, 0.8, w.net) : THREE.MathUtils.lerp(0.82, 1, w.net);
    // configurator: a compact network beside the picker / form
    const cfg = cfgOn
      ? landscape
        ? Math.min(CFG_FRAME.landscapeScale, (CFG_FRAME.widthFrac * visW) / (CFG_FRAME.netWidth * sTarget))
        : CFG_FRAME.portraitScale
      : !landscape && input.beat === "hero"
        ? 0.6
        : 1;
    w.scale = dmp(w.scale, sTarget * cfg * THREE.MathUtils.lerp(1, 0.55, w.logo), 2.2);
    this.framed = true;
    this.content.position.set(w.alignX, w.heroY, 0);
    this.content.scale.setScalar(w.fit * w.scale);
    this.content.updateMatrixWorld();

    // ---- pointer (to content-local plane z=0)
    const pointerOn = this.quality === "high" && input.pointer.active;
    const speed = Math.min(1, input.pointer.speed) * Math.exp(-Math.max(0, now - input.pointer.time) / 350);
    const strengthT = pointerOn ? 0.55 + speed * 0.9 : 0;
    const u = this.pMat.uniforms;
    u.uPointerStrength.value = damp(u.uPointerStrength.value, strengthT, 5, dt);
    if (pointerOn) {
      this.toLocal(input.pointer.x, input.pointer.y, camera, this.v1);
      u.uPointer.value.lerp(this.v1, 1 - Math.exp(-12 * dt));
    }
    if (input.tap.time !== this.lastTap && this.quality === "high") {
      this.lastTap = input.tap.time;
      this.toLocal(input.tap.x, input.tap.y, camera, this.v1);
      this.ripple.set(this.v1.x, this.v1.y, 0, 0);
    }
    this.ripple.w = this.quality === "high" ? Math.max(0, (now - this.lastTap) / 1000) : 99;
    u.uRipple.value.copy(this.ripple);

    // ---- particles
    u.uTime.value = this.time;
    u.uNet.value = w.net;
    u.uLogo.value = w.logo;
    u.uDark.value = w.dark;
    u.uWobble.value = w.wobble;
    u.uPixelRatio.value = pixelRatio;
    u.uHasSel.value = this.hasSel;
    u.uVis.value.set(this.nodeVis);
    u.uHi.value.set(this.nodeHi);
    u.uSize.value = (this.quality === "high" ? 44 : 48) * (0.9 + 0.1 * w.fit);
    const blending = w.dark > 0.5 ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (this.pMat.blending !== blending) this.pMat.blending = blending;

    // ---- fragments / node cards
    this.updateFragments(w);

    // ---- core
    const net = w.net;
    // the dormant core dissolves into the system as the network forms (only its warm glow stays)
    const coreScale = (1 - smoothstep(0.15, 0.85, net)) * (1 - w.logo);
    this.core.visible = coreScale > 0.01;
    this.core.position.set(
      THREE.MathUtils.lerp(CORE_HERO[0], CORE_NET[0], net),
      THREE.MathUtils.lerp(CORE_HERO[1], CORE_NET[1], net) + Math.sin(this.time * 0.6) * 0.05 * (1 - net),
      THREE.MathUtils.lerp(CORE_HERO[2], CORE_NET[2], net),
    );
    this.core.scale.setScalar(Math.max(0.0001, coreScale));
    this.core.rotation.y += dt * 0.12 * (1 - net * 0.6);
    this.core.rotation.x = 0.42 + Math.sin(this.time * 0.25) * 0.08;
    this.coreMat.emissiveIntensity = (0.08 + Math.sin(this.time * 1.4) * 0.03) * net * (1 - w.logo);
    this.coreGlow.position.set(CORE_NET[0] * net, CORE_NET[1] * net, CORE_NET[2] * net);
    this.coreGlowMat.uniforms.uAlpha.value = 0.12 * net * w.dark * (1 - w.logo);
    this.coreGlowMat.uniforms.uPixelRatio.value = pixelRatio;
    this.coreGlow.visible = this.coreGlowMat.uniforms.uAlpha.value > 0.005;

    const shadowA = 0.26 * (1 - w.dark) * (1 - net);
    this.shadowMat.uniforms.uAlpha.value = shadowA;
    this.shadow.visible = shadowA > 0.004;
    this.shadow.position.set(this.core.position.x, -1.32, -0.25);

    // ---- edges
    this.updateEdges(w);

    // ---- thread + pulses
    const tA = w.threadAlpha * (1 - w.logo);
    this.thread.visible = this.threadHalo.visible = tA > 0.005 && w.thread > 0.002;
    this.pulses.visible = this.thread.visible && w.thread > 0.25;
    if (this.thread.visible) {
      for (const m of [this.threadMat, this.threadHaloMat]) {
        m.uniforms.uDraw.value = w.thread;
        m.uniforms.uTime.value = this.time;
        m.uniforms.uAlpha.value = tA * (m === this.threadHaloMat ? w.dark : 1);
      }
      this.threadHaloMat.blending = w.dark > 0.5 ? THREE.AdditiveBlending : THREE.NormalBlending;
      const arr = this.pulsePos.array as Float32Array;
      for (let i = 0; i < 4; i++) {
        const f = ((this.time * 0.085 + i / 4) % 1) * w.thread;
        this.curve.getPointAt(Math.min(0.999, f), this.v2);
        arr[i * 3] = this.v2.x;
        arr[i * 3 + 1] = this.v2.y;
        arr[i * 3 + 2] = this.v2.z + 0.02;
      }
      this.pulsePos.needsUpdate = true;
      this.pulseMat.uniforms.uAlpha.value = tA * smoothstep(0.25, 0.6, w.thread) * (0.55 + 0.45 * w.dark);
      this.pulseMat.uniforms.uPixelRatio.value = pixelRatio;
    }

    // ---- glass dashboard
    const g = w.glass;
    this.glass.visible = g > 0.004;
    if (this.glass.visible) {
      this.glassMat.opacity = 0.06 * g;
      this.glassLineMat.opacity = 0.22 * g;
      this.barMat.opacity = 0.42 * g;
      this.glass.position.y = -0.6 + (1 - g) * 0.5;
      const heights = [0.32, 0.5, 0.42, 0.66, 0.58, 0.8, 1.0, 0.0];
      for (let i = 0; i < 7; i++) {
        const h = heights[i] * 0.85 * smoothstep(i * 0.06, 0.6 + i * 0.06, g);
        this.m4.compose(
          this.v3.set(-1.05 + i * 0.3, -0.7 + h / 2, 0.01),
          this.q.identity(),
          this.s.set(0.11, Math.max(0.001, h), 1),
        );
        this.bars.setMatrixAt(i, this.m4);
      }
      // thin top bar (title line)
      this.m4.compose(this.v3.set(-0.7, 0.6, 0.01), this.q.identity(), this.s.set(1.0, 0.05, 1));
      this.bars.setMatrixAt(7, this.m4);
      this.bars.instanceMatrix.needsUpdate = true;
    }

    // ---- camera
    this.updateCamera(input, camera, dt);
  }

  private updateFragments(w: W) {
    const t = this.time;
    const dark = w.dark;
    for (let i = 0; i < this.frags.length; i++) {
      const f = this.frags[i];
      // staggered per-fragment progress
      const x = Math.min(1, Math.max(0, (w.net - f.delay * 0.35) / 0.65));
      const m = x * x * (3 - 2 * x);
      this.fragProgress[i] = m;
      const node = NODES[f.node];
      const vis = this.nodeVis[f.node];
      const hi = this.nodeHi[f.node];

      // hero pose with gentle float
      const hx = f.hero[0] + Math.sin(t * 0.38 + f.phase) * 0.07;
      const hy = f.hero[1] + Math.cos(t * 0.31 + f.phase) * 0.09;
      const hz = f.hero[2];
      // node pose
      const bob = Math.sin(t * 0.8 + f.phase) * 0.025 * w.wobble;
      const nx = node.pos[0];
      const ny = node.pos[1] + bob;
      const nz = node.pos[2];
      // arc while travelling
      const arc = m * (1 - m) * 4 * 0.6;
      this.v1.set(
        THREE.MathUtils.lerp(hx, nx, m),
        THREE.MathUtils.lerp(hy, ny, m) + arc * 0.3,
        THREE.MathUtils.lerp(hz, nz, m) + arc,
      );

      this.e.set(
        f.heroRot[0] + Math.sin(t * 0.2 + f.phase) * 0.06,
        f.heroRot[1] + Math.cos(t * 0.17 + f.phase) * 0.08,
        f.heroRot[2],
      );
      this.qHero.setFromEuler(this.e);
      this.q.identity().slerp(this.qHero, 1 - m);

      const nodeScale = f.isNode ? vis * (1 + hi * 0.3) * (1 - w.logo) : 0;
      const sx = THREE.MathUtils.lerp(f.heroScale[0], NODE_CARD_SCALE[0] * nodeScale, m);
      const sy = THREE.MathUtils.lerp(f.heroScale[1], NODE_CARD_SCALE[1] * nodeScale, m);
      const sz = THREE.MathUtils.lerp(1, f.isNode ? Math.max(0.001, nodeScale) * 1.4 : 0.001, m);
      this.s.set(Math.max(0.0001, sx), Math.max(0.0001, sy), Math.max(0.0001, sz));
      this.m4.compose(this.v1, this.q, this.s);
      this.fragMesh.setMatrixAt(i, this.m4);

      // colour: hero grey (or orange accent) -> node card (dark/light) -> orange if highlighted
      if (f.accent) this.c1.copy(this.cOrange);
      else this.c1.copy(this.cGreys[Math.floor(f.shade * 3) % 3]);
      this.c2.copy(this.cNodeLight).lerp(this.cNodeDark, dark);
      const dimmed = this.hasSel * (1 - hi);
      this.c2.lerp(this.cOrange, hi * 0.85);
      if (dimmed > 0) this.c2.multiplyScalar(1 - dimmed * 0.35);
      this.c1.lerp(this.c2, m);
      this.fragMesh.setColorAt(i, this.c1);
    }
    this.fragMesh.instanceMatrix.needsUpdate = true;
    if (this.fragMesh.instanceColor) this.fragMesh.instanceColor.needsUpdate = true;
  }

  private updateEdges(w: W) {
    const arr = this.edgeColors.array as Float32Array;
    const base = w.net * (1 - w.logo) * THREE.MathUtils.lerp(0.35, 0.42, w.dark);
    this.edges.visible = base > 0.004;
    if (!this.edges.visible) return;
    this.c1.copy(this.cEdgeLight).lerp(this.cEdgeDark, w.dark);
    EDGES.forEach(([a, b], i) => {
      const ia = NODE_INDEX[a];
      const ib = NODE_INDEX[b];
      const vis = this.nodeVis[ia] * this.nodeVis[ib];
      const hi = Math.min(this.nodeHi[ia], this.nodeHi[ib]);
      const dim = 1 - this.hasSel * (1 - hi) * 0.6;
      this.c2.copy(this.c1).lerp(this.cOrange, hi * 0.9);
      const alpha = base * vis * dim * (1 + hi * 1.2);
      for (let k = 0; k < 2; k++) {
        const o = (i * 2 + k) * 4;
        arr[o] = this.c2.r;
        arr[o + 1] = this.c2.g;
        arr[o + 2] = this.c2.b;
        arr[o + 3] = alpha;
      }
    });
    this.edgeColors.needsUpdate = true;
  }

  private updateCamera(input: SceneInput, camera: THREE.PerspectiveCamera, dt: number) {
    const w = this.w;
    const px = input.pointer.active && this.quality === "high" ? input.pointer.x : 0;
    const py = input.pointer.active && this.quality === "high" ? input.pointer.y : 0;

    // overview: tiny pointer parallax, lift for operate
    const ox = px * 0.35;
    const oy = py * 0.22 + w.operate * 1.1;
    const oz = CAMERA.z;

    // dive: frame one node at a time
    if (input.beat === "dive" && input.diveNodes.length > 0) {
      const n = input.diveNodes.length;
      const s = Math.min(n - 0.0001, Math.max(0, input.beatProgress * n));
      const k = Math.floor(s);
      const blend = smoothstep(0.72, 1, s - k);
      const ia = NODE_INDEX[input.diveNodes[k]] ?? 0;
      const ib = NODE_INDEX[input.diveNodes[Math.min(n - 1, k + 1)]] ?? ia;
      this.nodeWorld(ia, this.v1);
      this.nodeWorld(ib, this.v2);
      this.v1.lerp(this.v2, blend);
      this.diveTarget.lerp(this.v1, 1 - Math.exp(-4 * dt));
    }
    const d = w.dive;
    const fit = w.fit;
    // keep the framed node clear of the DOM panel: right third on landscape, upper part on portrait
    const landscape = (camera.aspect || 1) >= 1.05;
    const lookDX = landscape ? -1.05 * fit : 0;
    const lookDY = landscape ? -0.05 : -0.75 * fit;
    this.v3.set(
      THREE.MathUtils.lerp(ox, this.diveTarget.x + lookDX * 0.6, d),
      THREE.MathUtils.lerp(oy, this.diveTarget.y + 0.3 * fit + lookDY, d),
      THREE.MathUtils.lerp(oz, this.diveTarget.z + 3.6 * fit + 0.6, d),
    );
    this.camPos.lerp(this.v3, 1 - Math.exp(-3 * dt));
    this.v3.set(
      THREE.MathUtils.lerp(0, this.diveTarget.x + lookDX, d),
      THREE.MathUtils.lerp(-0.15 * w.operate, this.diveTarget.y + lookDY, d),
      THREE.MathUtils.lerp(0, this.diveTarget.z, d),
    );
    this.camLook.lerp(this.v3, 1 - Math.exp(-3 * dt));
    camera.position.copy(this.camPos);
    camera.lookAt(this.camLook);
  }

  private toLocal(x: number, y: number, camera: THREE.Camera, out: THREE.Vector3) {
    this.ndc.set(x, y);
    this.raycaster.setFromCamera(this.ndc, camera);
    if (!this.raycaster.ray.intersectPlane(this.plane, out)) out.set(99, 99, 0);
    this.content.worldToLocal(out);
    return out;
  }

  /** Snap all damped values to their targets (offline renders, reduced jank on first frame). */
  settle(input: SceneInput, camera: THREE.PerspectiveCamera, pixelRatio: number, now: number, seconds = 6) {
    for (let i = 0; i < seconds * 30; i++) this.update(input, camera, 1 / 30, pixelRatio, now);
  }

  /** Make every object visible once so `renderer.compile` warms all programs. */
  forEachHidden(fn: (o: THREE.Object3D) => void) {
    this.root.traverse((o) => {
      if (!o.visible) fn(o);
    });
  }

  dispose() {
    this.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    });
    this.fragMesh.dispose();
    this.bars.dispose();
  }
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
