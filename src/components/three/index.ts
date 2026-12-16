// Public surface of the 3D layer. Nothing here imports three.js statically:
// the WebGL scene is loaded lazily by <SceneRoot /> (next/dynamic, ssr: false).
export { SceneRoot } from "./SceneRoot";
export { HeroFragments } from "./HeroFragments";
