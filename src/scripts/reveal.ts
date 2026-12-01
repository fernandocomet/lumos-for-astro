/**
 * Reusable "reveal from below" animation (move up + fade in), once.
 *
 * Markup API:
 *   data-reveal="view"     Reveal when the element enters the viewport. Elements entering
 *                          together are staggered (so a row of slides cascades).
 *   data-reveal="load"     Reveal on page load. Optional data-reveal-delay="0.1" (seconds).
 *   data-reveal-group  On a container: when it enters the viewport, its [data-reveal="group"]
 *                          descendants reveal in order with a stagger (also off-screen ones, e.g. slides).
 *   data-reveal="after-text"  Reveal after the scramble group in its [data-reveal-scope] finishes (data-reveal-delay adds a delay).
 *   data-reveal-subtle     Short move from high opacity. Use on LCP images so they're never hidden.
 *
 * No flash: BaseHead adds `motion-ok` to <html> before paint (JS on + motion allowed), and the CSS
 * there sets the start state. Without JS or with reduced motion nothing is hidden. If this script
 * never runs, a CSS fallback reveals everything after ~3s.
 * Call initReveal() / cleanupReveal(); both are wired to Astro ClientRouter events below.
 */
import { gsap } from "gsap";
import { whenMotion, isResuming, isOnOrAboveScreen } from "./motion.ts";

const STAGGER = 0.08;
let dispose: (() => void) | null = null;

/** Share of the image left below the fold at the start. Matches the CSS start state in BaseHead,
 *  so the top of a hero image is painted from the first frame (an early LCP). */
const RISE_SHARE = 0.55;

/** Start offset for a rise: RISE_SHARE of the element's height, capped at its clipping container's bottom. */
function riseDistance(el: HTMLElement) {
  const clip = el.closest<HTMLElement>("[data-reveal-clip]") ?? el.parentElement!;
  el.style.transform = "none"; // measure the final position, not the CSS start state
  const r = el.getBoundingClientRect();
  const full = Math.max(0, clip.getBoundingClientRect().bottom - r.top + 1);
  return Math.min(full, r.height * RISE_SHARE);
}

function from(el: HTMLElement) {
  if (el.hasAttribute("data-reveal-rise")) return { opacity: 1, y: riseDistance(el) };
  return el.hasAttribute("data-reveal-subtle") ? { opacity: 0.9, y: 12 } : { opacity: 0, y: 24 };
}

/** Resolve once every image inside is decoded (capped, so a broken image never keeps it hidden). */
function decoded(el: HTMLElement) {
  const imgs = [...el.querySelectorAll("img")];
  if (el instanceof HTMLImageElement) imgs.push(el);
  const vids = [...el.querySelectorAll("video")].map((v) => v.readyState >= 2 ? Promise.resolve() : new Promise<void>((r) => {
    v.addEventListener("loadeddata", () => r(), { once: true });
    v.addEventListener("error", () => r(), { once: true });
  }));
  const all = Promise.all([...imgs.map((img) => { img.loading = "eager"; return img.decode().catch(() => {}); }), ...vids]);
  return Promise.race([all, new Promise((r) => setTimeout(r, 4000))]);
}

function reveal(el: HTMLElement, delay = 0) {
  if (el.dataset.revealPending) return;
  el.dataset.revealPending = "true";
  const start = performance.now();
  decoded(el).then(() => {
    // Keep the intended stagger, minus time already spent waiting.
    const d = Math.max(0, delay - (performance.now() - start) / 1000);
    animate(el, d);
  });
}

function animate(el: HTMLElement, delay: number) {
  if (!el.dataset.revealArmed) return; // cleaned up while waiting
  const subtle = el.hasAttribute("data-reveal-subtle");
  const rise = el.hasAttribute("data-reveal-rise");
  gsap.to(el, {
    opacity: 1, y: 0, delay,
    duration: rise ? 0.5 : subtle ? 0.4 : 0.6,
    ease: rise ? "power3.out" : "power2.out",
    onComplete() {
      el.dataset.revealDone = "true";
      gsap.set(el, { clearProps: "opacity,transform" });
    },
  });
}

const afterDelay = (el: HTMLElement) => parseFloat(el.dataset.revealDelay ?? "0") || 0;

function setup(root: ParentNode) {
  // Motion switched back on mid-visit: what's already on or above the screen stays shown.
  if (isResuming()) root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => { if (isOnOrAboveScreen(el)) el.dataset.revealDone = "true"; });
  const els = [...root.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => !el.dataset.revealDone);
  // Take over from the CSS start state (and cancel its fallback animation).
  els.forEach((el) => { gsap.set(el, from(el)); el.dataset.revealArmed = "true"; });

  for (const el of els.filter((e) => e.dataset.reveal === "load")) {
    reveal(el, parseFloat(el.dataset.revealDelay ?? "0") || 0);
  }

  // Hero image rises: start at load alongside the text scramble, without waiting for decode
  // (the image is fetchpriority=high and already partly painted, see RISE_SHARE).
  for (const el of els.filter((e) => e.dataset.reveal === "after-scramble" && e.hasAttribute("data-reveal-rise"))) {
    el.dataset.revealPending = "true";
    animate(el, 0);
  }

  // After the on-load text scrambles finish (scramble.ts signals it).
  let fallback = 0;
  const afterScramble = els.filter((e) => e.dataset.reveal === "after-scramble" && !e.hasAttribute("data-reveal-rise"));
  const onScrambleDone = () => afterScramble.forEach((el) => reveal(el));
  if (afterScramble.length) {
    if (document.documentElement.dataset.scrambleLoadDone !== undefined) onScrambleDone();
    else document.addEventListener("scramble:load-done", onScrambleDone, { once: true });
    // Safety net: never wait longer than 3s (e.g. no on-load scramble on this page).
    fallback = window.setTimeout(onScrambleDone, 3000);
  }

  // After the text next to it finishes scrambling: the image waits, hidden but with its space
  // reserved, for "scramble:group-done" from its [data-reveal-scope] (e.g. the MediaText section).
  // Fallback: reveal anyway 3s after the scope enters the view.
  const afterText = els.filter((e) => e.dataset.reveal === "after-text");
  const textTimers: number[] = [];
  const textOffs: (() => void)[] = [];
  const tio = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      tio.unobserve(e.target);
      afterText
        .filter((x) => (x.closest("[data-reveal-scope]") ?? x) === e.target)
        .forEach((el) => textTimers.push(window.setTimeout(() => reveal(el, afterDelay(el)), 3000)));
    }
  }, { rootMargin: "0px 0px -5% 0px" });
  for (const el of afterText) {
    const scope = el.closest<HTMLElement>("[data-reveal-scope]") ?? el;
    const go = () => reveal(el, afterDelay(el));
    scope.addEventListener("scramble:group-done", go, { once: true });
    textOffs.push(() => scope.removeEventListener("scramble:group-done", go));
    tio.observe(scope);
  }

  let queue: HTMLElement[] = [];
  let frame = 0;
  const flush = () => {
    frame = 0;
    queue.forEach((el, i) => reveal(el, i * STAGGER));
    queue = [];
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      queue.push(e.target as HTMLElement);
    }
    // Keep document order so a group cascades top-left to bottom-right.
    queue.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    if (queue.length && !frame) frame = requestAnimationFrame(flush);
  }, { rootMargin: "0px 0px -8% 0px" });
  els.filter((e) => e.dataset.reveal === "view").forEach((el) => io.observe(el));

  const gio = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      gio.unobserve(e.target);
      const kids = [...e.target.querySelectorAll<HTMLElement>('[data-reveal="group"]')].filter((k) => !k.dataset.revealDone);
      kids.forEach((k, i) => reveal(k, Math.min(i, 6) * STAGGER));
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((g) => gio.observe(g));

  return () => {
    io.disconnect();
    gio.disconnect();
    document.removeEventListener("scramble:load-done", onScrambleDone);
    clearTimeout(fallback);
    tio.disconnect();
    textTimers.forEach(clearTimeout);
    textOffs.forEach((off) => off());
    cancelAnimationFrame(frame);
    // Leave everything visible (e.g. if reduced motion gets switched on mid-visit).
    els.forEach((el) => { gsap.killTweensOf(el); el.dataset.revealDone = "true"; delete el.dataset.revealArmed; delete el.dataset.revealPending; });
  };
}

export function initReveal(root: ParentNode = document) {
  cleanupReveal();
  dispose = whenMotion(() => setup(root));
}

export function cleanupReveal() {
  dispose?.();
  dispose = null;
}

let swapped = false;
initReveal();
document.addEventListener("astro:page-load", () => { if (swapped) initReveal(); swapped = false; });
document.addEventListener("astro:before-swap", () => { cleanupReveal(); swapped = true; });
