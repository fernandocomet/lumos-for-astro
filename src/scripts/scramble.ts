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
 *   data-scramble-group="once"      Same, without the hover / focus replay.
 *   data-scramble-item              A short, plain-text element inside a group.
 *   data-scramble-item="long"       A paragraph inside a group: faster, shorter scramble.
 *   data-scramble-long              Same fast mode for a data-scramble="load" paragraph.
 *   data-scramble-fade              An element inside a group that fades in instead of scrambling.
 *
 * Screen readers always get the real text (the visible scrambling copy is aria-hidden).
 * With reduced motion (system or the "Reduce motion" switch, see motion.ts), nothing is set up and text shows as is.
 * Call initScramble() / cleanupScramble(); both are wired to Astro ClientRouter events below.
 */
import { gsap } from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { whenMotion, isResuming, isOnOrAboveScreen } from "./motion.ts";

gsap.registerPlugin(ScrambleTextPlugin);

const CHARS = "lowercase";
const STAGGER = 0.06;

type Target = { el: HTMLElement; visual: HTMLElement; text: string; long: boolean };

let dispose: (() => void) | null = null;

/** Split an element into an sr-only real copy and an aria-hidden visual copy. Returns null for non-text elements. */
function prepare(outer: HTMLElement): Target | null {
  const el = textNode(outer);
  if (el.dataset.scrambleReady) {
    const visual = el.querySelector<HTMLElement>(":scope > [data-scramble-visual]");
    return visual ? { el, visual, text: visual.dataset.scrambleText ?? "", long: outer.dataset.scrambleItem === "long" || outer.hasAttribute("data-scramble-long") } : null;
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
  return { el, visual, text, long: outer.dataset.scrambleItem === "long" || outer.hasAttribute("data-scramble-long") };
}

/** Wrappers with a single child (e.g. Eyebrow's div > p) scramble the innermost element. */
function textNode(el: HTMLElement): HTMLElement {
  let n = el;
  const ownText = (x: HTMLElement) => [...x.childNodes].some((c) => c.nodeType === Node.TEXT_NODE && c.textContent?.trim());
  while (!n.dataset.scrambleReady && n.children.length === 1 && !ownText(n) && n.firstElementChild instanceof HTMLElement) n = n.firstElementChild;
  return n;
}

function restore(outer: HTMLElement) {
  const el = textNode(outer);
  if (!el.dataset.scrambleReady) return;
  const visual = el.querySelector<HTMLElement>(":scope > [data-scramble-visual]");
  if (visual) { gsap.killTweensOf(visual); el.textContent = visual.dataset.scrambleText ?? visual.textContent; }
  gsap.set(el, { clearProps: "height,overflow" });
  delete el.dataset.scrambleReady;
}

/** Stop a running scramble and put the real text and natural size back. */
function reset({ el, visual, text }: Target) {
  gsap.killTweensOf(visual);
  gsap.set(el, { clearProps: "height,overflow" });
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
      // Lock the element's FINAL box: measure with the real text in place (fonts are loaded before
      // any scramble starts, see setup), so releasing the lock changes nothing.
      visual.textContent = text;
      const lines = visual.getClientRects();
      if (!lines.length || !lines[0].width) return; // hidden variant (e.g. short/long date)
      // Pin the text's own box (one line or wrapped) so nothing around it, including table columns, moves.
      // Also pin the element's own block height, so wrapping changes inside can't move anything.
      // Overflow stays visible so tall glyphs and accents are never clipped.
      if (getComputedStyle(el).display !== "inline") gsap.set(el, { height: el.getBoundingClientRect().height, overflow: "visible" });
      const single = lines.length === 1;
      const r = visual.getBoundingClientRect();
      // Single line: inline-block with visible overflow keeps its baseline on the text's own
      // baseline, so the title sits exactly where it did (no shift on hover/replay).
      gsap.set(visual, single
        ? { display: "inline-block", width: r.width, overflow: "visible", verticalAlign: "baseline", whiteSpace: "nowrap" }
        : { display: "block", width: r.width, height: r.height, overflow: "visible", whiteSpace: "normal" });
    },
    onComplete() {
      visual.textContent = text;
      gsap.set(visual, { clearProps: "display,width,height,overflow,verticalAlign,whiteSpace" });
      gsap.set(el, { clearProps: "height,overflow" });
    },
  });
}

/** Signal that the on-load scrambles finished (reveal.ts waits on it for e.g. the hero image). */
function loadDone() {
  document.documentElement.dataset.scrambleLoadDone = "";
  document.dispatchEvent(new Event("scramble:load-done"));
}

function setup(root: ParentNode) {
  const cleanups: (() => void)[] = [];
  let cancelled = false;
  const resuming = isResuming(); // motion switched back on mid-visit: don't replay what was already shown
  if (!resuming) delete document.documentElement.dataset.scrambleLoadDone;

  // On load. Wait for web fonts so every lock is measured at the final size.
  const loadTargets = [...root.querySelectorAll<HTMLElement>('[data-scramble="load"]')].map((el) => {
    cleanups.push(() => restore(el));
    return { el, t: prepare(el) };
  });
  document.fonts.ready.then(() => {
    if (cancelled) return;
    if (resuming) return loadDone();
    const tweens = loadTargets
      .map(({ el, t }) => t && scramble(t, parseFloat(el.dataset.scrambleDelay ?? "0") || 0))
      .filter((tw): tw is gsap.core.Tween => !!tw);
    if (!tweens.length) return loadDone();
    let left = tweens.length;
    tweens.forEach((tw) => tw.then(() => { if (--left === 0) loadDone(); }));
  });
  cleanups.push(() => { cancelled = true; });

  // Groups: in-view once, replay on hover/focus
  const groups = [...root.querySelectorAll<HTMLElement>("[data-scramble-group]")];
  const parts = new Map<HTMLElement, { texts: Target[]; fades: HTMLElement[] }>();
  for (const g of groups) {
    const items = [...g.querySelectorAll<HTMLElement>("[data-scramble-item]")];
    const texts = items.map(prepare).filter((t): t is Target => !!t);
    const fades = [...g.querySelectorAll<HTMLElement>("[data-scramble-fade]")];
    if (fades.length) gsap.set(fades, { opacity: 0 });
    parts.set(g, { texts, fades });

    // data-scramble-group="once": in-view only, no hover/focus replay (e.g. section content).
    const replay = () => { if (g.dataset.scrambleDone && g.dataset.scrambleGroup !== "once") texts.forEach((t) => scramble(t)); };
    g.addEventListener("mouseenter", replay);
    g.addEventListener("focusin", replay);
    cleanups.push(() => {
      g.removeEventListener("mouseenter", replay);
      g.removeEventListener("focusin", replay);
      items.forEach(restore);
      if (fades.length) { gsap.killTweensOf(fades); gsap.set(fades, { clearProps: "opacity" }); }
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
      // Paragraphs (long mode) follow each other with a small stagger; the group is done after the last.
      let n = 0;
      const tweens = p.texts.map((t) => scramble(t, t.long ? d + 0.12 * n++ : d)).filter((tw): tw is gsap.core.Tween => !!tw);
      // Tell listeners (reveal.ts: images waiting for their text) that this group's text is final.
      const done = () => g.dispatchEvent(new CustomEvent("scramble:group-done", { bubbles: true }));
      if (tweens.length) Promise.all(tweens.map((tw) => tw.then(() => {}))).then(done);
      else done();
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
  document.fonts.ready.then(() => {
    if (cancelled) return;
    for (const g of groups) {
      if (resuming && isOnOrAboveScreen(g)) {
        g.dataset.scrambleDone = "true"; // already seen: show as is; hover replay still works
        const p = parts.get(g);
        if (p?.fades.length) gsap.set(p.fades, { opacity: 1 });
        g.dispatchEvent(new CustomEvent("scramble:group-done", { bubbles: true }));
      } else io.observe(g);
    }
  });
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

/**
 * Scramble an aria-hidden element's text into `text` with the same feel as data-scramble items.
 * For components that drive their own sequence (e.g. RoleList rotation). Callers must check
 * motionAllowed() first and keep the real text available to screen readers.
 */
export function scrambleInto(el: HTMLElement, text: string): gsap.core.Tween {
  gsap.killTweensOf(el);
  return gsap.to(el, {
    duration: Math.min(0.9, 0.3 + text.length * 0.012),
    ease: "none",
    scrambleText: { text, chars: CHARS, speed: 0.6, revealDelay: 0.1 },
  });
}

export function initScramble(root: ParentNode = document) {
  cleanupScramble();
  // Only animate while motion is allowed (motion.ts); reducing it reverts to the real text.
  dispose = whenMotion(() => setup(root));
}

export function cleanupScramble() {
  dispose?.();
  dispose = null;
}

// Works now (plain page loads) and with Astro's ClientRouter later.
let swapped = false;
initScramble();
// astro:page-load also fires on the first load with ClientRouter; only re-run after a swap.
document.addEventListener("astro:page-load", () => { if (swapped) initScramble(); swapped = false; });
document.addEventListener("astro:before-swap", () => { cleanupScramble(); swapped = true; });
