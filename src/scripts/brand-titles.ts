/**
 * Titles on the brand page: fade in and rise 14px, once, as each one scrolls into view.
 * Slower than reveal.ts and later on the screen, because here only the titles move.
 * The start state and its no-script fallback come from [data-reveal] in BaseHead.
 */
import { gsap } from "gsap";
import { whenMotion, isResuming, isOnOrAboveScreen } from "./motion.ts";

const show = (title: HTMLElement) => {
  title.dataset.revealDone = "true";
  gsap.set(title, { clearProps: "opacity,transform" });
};

whenMotion(() => {
  const all = [...document.querySelectorAll<HTMLElement>('[data-reveal="title"]')];
  // Motion switched back on mid-visit: what was already seen stays as it is.
  if (isResuming()) all.filter(isOnOrAboveScreen).forEach(show);
  const titles = all.filter((title) => !title.dataset.revealDone);
  titles.forEach((title) => {
    gsap.set(title, { opacity: 0, y: 14 });
    title.dataset.revealArmed = "true";
  });

  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, i) => {
        const title = entry.target as HTMLElement;
        observer.unobserve(title);
        gsap.to(title, { opacity: 1, y: 0, duration: 0.8, delay: i * 0.08, ease: "power2.out", onComplete: () => show(title) });
      });
  }, { rootMargin: "0px 0px -15% 0px" });
  titles.forEach((title) => observer.observe(title));

  return () => {
    observer.disconnect();
    titles.forEach((title) => {
      gsap.killTweensOf(title);
      delete title.dataset.revealArmed;
      show(title);
    });
  };
});
