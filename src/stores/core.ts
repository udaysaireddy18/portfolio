import type { DimensionId } from "@/types/content";
export type Form = "home" | DimensionId;
/**
 * Mutable scene state read inside the render loop. It is deliberately not React
 * state: scroll and pointer values change every frame and must not re-render.
 */
export const core = {
  routeForm: "home" as Form,
  preview: null as DimensionId | null,
  get form(): Form { return this.routeForm === "home" && this.preview ? this.preview : this.routeForm; },
  set form(value: Form) { this.routeForm = value; },
  /** home page scroll: 0 hero, 1 navigation, 2 work, 3 contact */
  stage: 0,
  /** which region faces the viewer in the navigation section */
  focus: 0,
  hover: -1,
  /** 0..1 fade for content scrolling over the scene */
  dim: 0,
  intro: -1,
  introDone: false,
  skipIntro: false,
  pulse: 0,
  dragX: 0, dragY: 0,
  px: 0, py: 0,
  tiltX: 0, tiltY: 0,
  /** assistant state drives the neural core */
  activity: 0,
  lensZoom: 0,
  labels: [] as (HTMLElement | null)[],
  progress: 0,
  hand: null as null | { x: number; y: number; pinch: number },
};
type Listener = () => void;
const subs = new Set<Listener>();
export const onCore = (f: Listener) => { subs.add(f); return () => { subs.delete(f); }; };
export const emitCore = () => subs.forEach((f) => f());
