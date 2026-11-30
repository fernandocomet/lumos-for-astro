/**
 * Reusable scramble-text animations (GSAP ScrambleTextPlugin).
 *
 * Markup API:
 *   data-scramble="load"            Scramble once on page load. Optional data-scramble-delay="0.15" (seconds).
 *   data-scramble-group             A card/row. Its [data-scramble-item] texts scramble together when it
 *                                   scrolls into view (once, staggered with other groups entering at the
 *                                   same time) and again on hover / keyboard focus.
 *   Dispatch a bubbling "scramble:refresh" event from a container (e.g. after filtering) to replay
 *   all its visible groups: in-view ones at once with the stagger, the rest as they scroll in.
 *   data-scramble-item              A short, plain-text element inside a group.
 *   data-scramble-item="long"       A paragraph inside a group: faster, shorter scramble.
 *   data-scramble-fade              An element inside a group that fades in instead of scrambling.
 *
 * Screen readers always get the real text (the visible scrambling copy is aria-hidden).
 * With prefers-reduced-motion: reduce, nothing is set up and text shows as is.
 * Call initScramble() / cleanupScramble(); both are wired to Astro ClientRouter events below.
 */
import { gsap } from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(ScrambleTextPlugin);

const CHARS = "lowercase";
const STAGGER = 0.06;

type Target = { el: HTMLElement; visual: HTMLElement; text: string; long: boolean };

let mm: gsap.MatchMedia | null = null;

/** Split an element into an sr-only real copy and an aria-hidden visual copy. Returns null for non-text elements. */
function prepare(el: HTMLElement): Target | null {
  if (el.dataset.scrambleReady) {
    const visual = el.querySelector<HTMLElement>(":scope > [data-scramble-visual]");
    return visual ? { el, visual, text: visual.dataset.scrambleText ?? "", long: el.dataset.scrambleItem === "long" } : null;
  }
  if (el.children.length > 0) return null; // only plain text
  const text = (el.textContent ?? "").trim();
  if (!text) return null;
  const real = document.createElement("span");
  real.className = "sr-only";
  real.textContent = text;
  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  visual.dataset.scrambleVisual = "";
  visual.dataset.scrambleText = text;
  visual.textContent = text;
  el.replaceChildren(real, visual);
  el.dataset.scrambleReady = "true";
  return { el, visual, text, long: el.dataset.scrambleItem === "long" };
}

function restore(el: HTMLElement) {
  if (!el.dataset.scrambleReady) return;
  const visual = el.querySelector<HTMLElement>(":scope > [data-scramble-visual]");
  if (visual) el.textContent = visual.dataset.scrambleText ?? visual.textContent;
  delete el.dataset.scrambleReady;
}

/** Stop a running scramble and put the real text and natural size back. */
function reset({ visual, text }: Target) {
  gsap.killTweensOf(visual);
  visual.textContent = text;
  gsap.set(visual, { clearProps: "display,width,height,overflow,verticalAlign,whiteSpace" });
}

/** Scramble one target with its final size reserved, so nothing around it moves. */
function scramble({ el, visual, text, long }: Target, delay = 0): gsap.core.Tween | null {
  if (gsap.isTweening(visual)) return null;
  return gsap.to(visual, {
    delay,
    // Long text (data-scramble-item="long"): fixed short duration and faster char swaps so it resolves quickly.
    duration: long ? 0.45 : Math.min(0.9, 0.3 + text.length * 0.012),
    ease: "none",
    scrambleText: long
      ? { text, chars: CHARS, speed: 1.5, revealDelay: 0 }
      : { text, chars: CHARS, speed: 0.6, revealDelay: 0.1 },
    onStart() {
      // Lock the element's final box (measured when the tween starts) so nothing around it moves.
      const lines = visual.getClientRects();
      if (!lines.length || !lines[0].width) return; // hidden variant (e.g. short/long date)
      // Pin the text's own box (one line or wrapped) so nothing around it, including table columns, moves.
      const single = lines.length === 1;
      const r = visual.getBoundingClientRect();
      gsap.set(visual, {
        display: single ? "inline-block" : "block",
        width: r.width, height: r.height, overflow: "hidden",
        verticalAlign: "bottom", whiteSpace: single ? "nowrap" : "normal",
      });
    },
    onComplete() {
      visual.textContent = text;
      gsap.set(visual, { clearProps: "display,width,height,overflow,verticalAlign,whiteSpace" });
    },
  });
}

function setup(root: ParentNode) {
  const cleanups: (() => void)[] = [];

  // On load
  for (const el of root.querySelectorAll<HTMLElement>('[data-scramble="load"]')) {
    const t = prepare(el);
    if (t) scramble(t, parseFloat(el.dataset.scrambleDelay ?? "0") || 0);
    cleanups.push(() => restore(el));
  }

  // Groups: in-view once, replay on hover/focus
  const groups = [...root.querySelectorAll<HTMLElement>("[data-scramble-group]")];
  const parts = new Map<HTMLElement, { texts: Target[]; fades: HTMLElement[] }>();
  for (const g of groups) {
    const items = [...g.querySelectorAll<HTMLElement>("[data-scramble-item]")];
    const texts = items.map(prepare).filter((t): t is Target => !!t);
    const fades = [...g.querySelectorAll<HTMLElement>("[data-scramble-fade]")];
    if (fades.length) gsap.set(fades, { opacity: 0 });
    parts.set(g, { texts, fades });

    const replay = () => { if (g.dataset.scrambleDone) texts.forEach((t) => scramble(t)); };
    g.addEventListener("mouseenter", replay);
    g.addEventListener("focusin", replay);
    cleanups.push(() => {
      g.removeEventListener("mouseenter", replay);
      g.removeEventListener("focusin", replay);
      items.forEach(restore);
      if (fades.length) gsap.set(fades, { clearProps: "opacity" });
      delete g.dataset.scrambleDone;
    });
  }

  // IntersectionObserver ignores display:none / [hidden] items, so filtered or
  // other-view items animate when they become visible. Entries arriving together are staggered.
  let queue: HTMLElement[] = [];
  let frame = 0;
  const flush = () => {
    frame = 0;
    queue.forEach((g, i) => {
      const p = parts.get(g);
      if (!p) return;
      const d = i * STAGGER;
      p.texts.forEach((t) => scramble(t, d));
      if (p.fades.length) gsap.to(p.fades, { opacity: 1, duration: 0.5, delay: d + 0.1, ease: "power1.out" });
      g.dataset.scrambleDone = "true";
    });
    queue = [];
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      queue.push(e.target as HTMLElement);
    }
    if (queue.length && !frame) frame = requestAnimationFrame(flush);
  }, { rootMargin: "0px 0px -5% 0px" });
  groups.forEach((g) => io.observe(g));
  cleanups.push(() => { io.disconnect(); cancelAnimationFrame(frame); });

  // "scramble:refresh" (dispatched by e.g. a filter or view switch): every visible group
  // replays. Ones in the viewport now animate together with the scroll-in stagger; the rest
  // re-arm and animate when they scroll into view.
  const onRefresh = (event: Event) => {
    const scope = event.target as HTMLElement;
    requestAnimationFrame(() => {
      const vh = window.innerHeight;
      for (const g of groups) {
        if (!scope.contains(g)) continue;
        const p = parts.get(g);
        if (!p) continue;
        io.unobserve(g);
        queue = queue.filter((q) => q !== g);
        p.texts.forEach(reset);
        delete g.dataset.scrambleDone;
        const r = g.getBoundingClientRect();
        if (!r.height) { io.observe(g); continue; } // hidden: wait until it's shown and in view
        if (p.fades.length) { gsap.killTweensOf(p.fades); gsap.set(p.fades, { opacity: 0 }); }
        if (r.bottom > 0 && r.top < vh * 0.95) queue.push(g);
        else io.observe(g);
      }
      flush();
    });
  };
  document.addEventListener("scramble:refresh", onRefresh);
  cleanups.push(() => document.removeEventListener("scramble:refresh", onRefresh));

  return () => cleanups.forEach((c) => c());
}

export function initScramble(root: ParentNode = document) {
  cleanupScramble();
  mm = gsap.matchMedia();
  // Only animate when motion is allowed; matchMedia reverts everything if the preference changes.
  mm.add("(prefers-reduced-motion: no-preference)", () => setup(root));
}

export function cleanupScramble() {
  mm?.revert();
  mm = null;
}

// Works now (plain page loads) and with Astro's ClientRouter later.
let swapped = false;
initScramble();
// astro:page-load also fires on the first load with ClientRouter; only re-run after a swap.
document.addEventListener("astro:page-load", () => { if (swapped) initScramble(); swapped = false; });
document.addEventListener("astro:before-swap", () => { cleanupScramble(); swapped = true; });
