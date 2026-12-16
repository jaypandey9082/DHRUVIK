"use client";

/**
 * The WebGL canvas. Loaded lazily by <SceneRoot /> (next/dynamic, ssr: false) so three.js never
 * ships in the initial bundle. One canvas, procedural lighting, no CDN assets, no postprocessing
 * (the canvas is transparent over the DOM page; glow is done in the shaders instead).
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { emit, setQuality, story, subscribe } from "@/lib/story";
import { CAMERA, NODES, PARTICLES } from "./scene/config";
import { LOGO_POINTS_URL, loadLogoPoints } from "./logoShape";
import { SystemScene } from "./scene/SystemScene";
import styles from "./scene.module.css";

export default function Experience({ mobile }: { mobile: boolean }) {
  const maxDpr = mobile ? 1.25 : 1.5;
  const [dpr, setDpr] = useState(maxDpr);
  const [running, setRunning] = useState(true);

  // Render only while the tab is visible and the story is on screen.
  useEffect(() => {
    const update = () => setRunning(!document.hidden && story.inStory);
    document.addEventListener("visibilitychange", update);
    const unsub = subscribe((e) => {
      if (e === "beat") update();
    });
    return () => {
      document.removeEventListener("visibilitychange", update);
      unsub();
    };
  }, []);

  return (
    <>
    <Canvas
      dpr={[1, dpr]}
      frameloop={running ? "always" : "never"}
      flat
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: CAMERA.fov, position: [0, 0, CAMERA.z], near: 0.1, far: 60 }}
      performance={{ min: 0.6 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => {
          setDpr((d) => Math.max(1, d - 0.25));
          setQuality("low");
        }}
        onIncline={() => {
          setDpr(maxDpr);
          if (!mobile) setQuality("high");
        }}
        onFallback={() => {
          setDpr(1);
          setQuality("low");
        }}
      />
      <AdaptiveDpr />
      <SceneContents mobile={mobile} />
    </Canvas>
    <LabelOverlay />
    </>
  );
}

function SceneContents({ mobile }: { mobile: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const [sys] = useState(
    () => new SystemScene({ quality: story.quality, maxParticles: mobile ? PARTICLES.low : PARTICLES.high }),
  );
  const frames = useRef(0);
  const lastT = useRef(story.t);

  // configurator selection + quality changes (rare, discrete)
  useEffect(() => {
    sys.setSelection(story.system.nodes);
    sys.setQuality(story.quality);
    return subscribe((e) => {
      if (e === "system") sys.setSelection(story.system.nodes);
      if (e === "quality") sys.setQuality(story.quality);
    });
  }, [sys]);

  // swap the procedural placeholder for the real mark once its points arrive (lazy, non-blocking)
  useEffect(() => {
    let alive = true;
    loadLogoPoints(sys.count, mobile ? LOGO_POINTS_URL.mobile : LOGO_POINTS_URL.desktop).then((sample) => {
      if (alive && sample) sys.setLogo(sample);
    });
    return () => {
      alive = false;
    };
  }, [sys, mobile]);

  // warm up every shader program once (high quality only) to avoid hitches mid-scroll
  useEffect(() => {
    if (story.quality !== "high") return;
    const hidden: THREE.Object3D[] = [];
    sys.forEachHidden((o) => {
      o.visible = true;
      hidden.push(o);
    });
    gl.compile(scene, camera);
    hidden.forEach((o) => (o.visible = false));
  }, [sys, gl, scene, camera]);

  useEffect(
    () => () => {
      sys.dispose();
      story.canvasReady = false;
      emit("canvasReady");
    },
    [sys],
  );

  useFrame((state, dt) => {
    if (story.beat === "close") {
      closeEl ??= document.querySelector<HTMLElement>('[data-beat="close"]');
      if (closeEl) story.closeTop = closeEl.getBoundingClientRect().top / window.innerHeight;
    }
    sys.update(story, camera, dt, state.viewport.dpr, performance.now());
    // lower resolution briefly while scrolling fast (AdaptiveDpr restores it)
    if (Math.abs(story.t - lastT.current) > 0.015) state.performance.regress();
    lastT.current = story.t;
    if (!story.canvasReady && ++frames.current === 3) {
      story.canvasReady = true;
      emit("canvasReady");
    }
  }, -1);

  return (
    <>
      <primitive object={sys.root} dispose={null} />
      <Labels sys={sys} />
    </>
  );
}

/**
 * Few, crisp DOM labels. They live in a plain overlay outside the Canvas (no extra React
 * roots); this projector writes position/opacity straight to the DOM each frame.
 */
const labelEls: (HTMLDivElement | null)[] = [];
let closeEl: HTMLElement | null = null;
const _v = new THREE.Vector3();

function Labels({ sys }: { sys: SystemScene }) {
  const last = useRef<string[]>([]);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  useFrame(() => {
    const w = sys.w;
    for (let i = 0; i < NODES.length; i++) {
      const el = labelEls[i];
      if (!el) continue;
      const o = Math.round(w.labels * sys.nodeVis[i] * (1 - w.logo) * (1 - w.dive * 0.4) * 100) / 100;
      const n = NODES[i];
      // below the card; highlighted cards grow 30%, so their label drops a little further
      _v.set(n.pos[0], n.pos[1] - 0.42 - 0.12 * sys.nodeHi[i], n.pos[2]);
      sys.content.localToWorld(_v);
      _v.project(camera);
      const x = Math.round((_v.x * 0.5 + 0.5) * size.width);
      const y = Math.round((-_v.y * 0.5 + 0.5) * size.height) + 4;
      const hi = sys.nodeHi[i] > 0.5 ? "1" : "0";
      const behind = _v.z > 1;
      const key = `${o}|${hi}|${x}|${y}|${behind}`;
      if (last.current[i] === key) continue;
      last.current[i] = key;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      el.style.opacity = behind ? "0" : String(o);
      el.style.visibility = behind || o < 0.01 ? "hidden" : "visible";
      el.dataset.hi = hi;
    }
  });

  return null;
}

export function LabelOverlay() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {NODES.map((n, i) => (
        <div
          key={n.id}
          ref={(el) => {
            labelEls[i] = el;
          }}
          className={styles.label}
          style={{ position: "absolute", left: 0, top: 0, opacity: 0, visibility: "hidden", willChange: "transform" }}
        >
          {n.label}
        </div>
      ))}
    </div>
  );
}
