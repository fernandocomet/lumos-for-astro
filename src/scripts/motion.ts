/**
 * Motion preference: the single source of truth for every animation on the site.
 *
 * Rule: the visitor's own choice (the "Reduce motion" switch, stored in localStorage
 * under "reduce-motion" as "on" | "off") wins; without one we follow the system's
 * prefers-reduced-motion. BaseHead applies the same rule inline before first paint.
 *
 * State lives on <html>:
 *   .motion-ok       animation allowed (also means JS runs)
 *   .motion-reduced  reduced motion: everything static and visible
 *
 * HOW NEW ANIMATIONS SHOULD CHECK IT
 * - CSS: put start states / looping animations under `.motion-ok …`, or stop them
 *   under `.motion-reduced …`. Never use @media (prefers-reduced-motion) directly.
 * - GSAP / JS: wrap set-up in `whenMotion(() => { …; return cleanup })`. It runs
 *   while motion is allowed and reverts (plus calls cleanup) the moment it is reduced.
 *   Cleanup must leave everything in its final, visible state.
 * - One-off checks: `motionAllowed()`; react to changes with `onMotionChange(cb)`.
 * - Page transitions (future): skip them when `!motionAllowed()`.
 */
import { gsap } from "gsap";

const KEY = "reduce-motion";
const root = document.documentElement;
const system = window.matchMedia("(prefers-reduced-motion: reduce)");

function stored(): "on" | "off" | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "on" || v === "off" ? v : null;
  } catch {
    return null;
  }
}

function computeReduced() {
  const s = stored();
  return s ? s === "on" : system.matches;
}

let reduced = computeReduced();
type Listener = (allowed: boolean) => void;
const listeners = new Set<Listener>();

function applyClasses() {
  root.classList.toggle("motion-reduced", reduced);
  root.classList.toggle("motion-ok", !reduced);
}
applyClasses();

function update() {
  const next = computeReduced();
  if (next === reduced) return;
  reduced = next;
  if (reduced) {
    // Stop first (listeners revert to the final state), then drop the start-state CSS.
    listeners.forEach((cb) => cb(false));
    applyClasses();
  } else {
    // Set up first (listeners can mark on-screen content as already shown), then allow motion CSS.
    listeners.forEach((cb) => cb(true));
    applyClasses();
  }
  document.dispatchEvent(new CustomEvent("motion:change", { detail: { allowed: !reduced } }));
}

system.addEventListener("change", update);
window.addEventListener("storage", (e) => { if (e.key === KEY) update(); });

export const motionAllowed = () => !reduced;
export const isReduceMotionOn = () => reduced;

/** true/false stores the visitor's choice; null goes back to following the system. */
export function setReduceMotion(on: boolean | null) {
  try {
    if (on === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  update();
}

export function onMotionChange(cb: Listener) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** True while the current set-up was started by switching motion back on (not a page load). */
let resuming = false;
export const isResuming = () => resuming;

/**
 * Run `setup` while motion is allowed, inside a gsap.context so every tween/set it makes
 * is reverted when motion gets reduced. Replaces gsap.matchMedia("(prefers-reduced-motion…)").
 * Returns a dispose function (e.g. for astro:before-swap).
 */
export function whenMotion(setup: () => void | (() => void)) {
  let ctx: gsap.Context | null = null;
  const start = (fromToggle: boolean) => {
    if (ctx) return;
    resuming = fromToggle;
    ctx = gsap.context(() => setup());
    resuming = false;
  };
  const stop = () => { ctx?.revert(); ctx = null; };
  if (!reduced) start(false);
  const off = onMotionChange((allowed) => (allowed ? start(true) : stop()));
  return () => { off(); stop(); };
}

/** True when an element is (partly) above the bottom of the viewport: already seen. */
export const isOnOrAboveScreen = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.top < window.innerHeight;
};
