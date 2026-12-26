import { motionAllowed } from "@/scripts/motion.ts";
import { CENTRE, RIM, SIZE, TRIM } from "@/utils/wheel-size.ts";

const TURN = 2 * Math.PI;
const INTRO_MS = 3200;
const HOVER_OUT_MS = 120;
const DOT = 2; // radius of a line's end dots
const LANE = 5; // spacing between the overview's parallel lines
const GUTTER = 24; // where a single line turns, left of the panel
const DROP = 24; // how far below a note's top edge its line arrives, clear of the corner
/** Where the selected entry comes to rest, in turns from the top: facing the panel. */
const REST = { beside: 0.25, stacked: 0.5 };
const SPIN_MS = { min: 600, perTurn: 1600 };
const EPSILON = 1e-6;
const PANEL_URL = "/wheel/panel/"; // + branch: the opened views of that branch
const LOAD_TRIES = 3;
const LIFT = 14; // matches --_lift in Wheel.astro, in wheel units

/** Ids are paths ("web/works/codon65"), so belonging is a prefix. */
const contains = (outer: string, inner: string) =>
  inner.startsWith(`${outer}/`);
const parentOf = (id: string) => id.slice(0, Math.max(0, id.lastIndexOf("/")));
const branchOf = (id: string) => id.split("/")[0];

export function mountWheel(root: HTMLElement) {
  const wheel = root.querySelector<SVGSVGElement>("[data-wheel]")!;
  const panel = root.querySelector<HTMLElement>("[data-panel]")!;
  const lines = root.querySelector<SVGSVGElement>("[data-lines]")!;
  const rotor = wheel.querySelector<SVGGElement>("[data-rotor]")!;
  const segments = [...wheel.querySelectorAll<SVGGElement>(".wheel_segment")];
  const views = new Map(
    [...panel.querySelectorAll<HTMLElement>("[data-view]")].map((v) => [
      v.dataset.view!,
      v,
    ]),
  );
  const loadError = panel.querySelector<HTMLElement>("[data-view-error]")!;
  const byId = new Map(segments.map((s) => [s.dataset.id!, s]));
  const isLeaf = (s: Element) => s.classList.contains("is-leaf");

  let selected = "";

  const startedAt = performance.now();
  setTimeout(() => root.classList.remove("is-intro"), INTRO_MS);

  // ── Selection ───────────────────────────────────────────────

  function render() {
    const current = byId.get(selected);
    // A group lights its own slices; a branch or a leaf lights the whole branch.
    const isGroup = !!current && !isLeaf(current) && selected.includes("/");
    wheel.classList.toggle("has-selection", !!current);
    for (const s of segments) {
      const id = s.dataset.id!;
      const inSelection =
        !!current &&
        branchOf(id) === branchOf(selected) &&
        (!isGroup ||
          id === selected ||
          contains(id, selected) ||
          contains(selected, id));
      s.classList.toggle("in-selection", inSelection);
      s.classList.toggle("is-selected", s === current);
      s.classList.toggle(
        "is-tinted",
        inSelection && !isLeaf(current!) && isLeaf(s),
      );
    }
    views.forEach((view, id) => (view.hidden = id !== selected));
    loadError.hidden = true;
  }

  // ── Loading the texts ───────────────────────────────────────

  const loads = new Map<string, Promise<void>>();

  async function fetchViews(branch: string) {
    for (let attempt = 1; ; attempt++) {
      try {
        const response = await fetch(`${PANEL_URL}${branch}/`);
        if (!response.ok) throw new Error(`${response.status}`);
        return await response.text();
      } catch (error) {
        if (attempt === LOAD_TRIES) throw error;
      }
    }
  }

  function loadBranch(branch: string) {
    let load = loads.get(branch);
    if (!load) {
      load = fetchViews(branch).then((html) => {
        const piece = document.createRange().createContextualFragment(html);
        for (const view of piece.querySelectorAll<HTMLElement>("[data-view]"))
          views.set(view.dataset.view!, view);
        panel.append(piece);
      });
      loads.set(branch, load);
      // A failed load is forgotten, so the next click asks again.
      load.catch(() => loads.delete(branch));
    }
    return load;
  }

  /** Shows the selection once its text is here, unless the visitor has moved on. */
  function showWhenLoaded(id: string) {
    if (views.has(id)) return;
    loadBranch(branchOf(id)).then(
      () => {
        if (selected !== id) return;
        render();
        drawLines();
      },
      () => {
        if (selected === id) loadError.hidden = false;
      },
    );
  }

  const isStacked = () => getComputedStyle(lines).display === "none";

  function select(
    id: string,
    { updateUrl = true, animate = true, then = () => {} } = {},
  ) {
    selected = byId.has(id) ? id : "";
    render();
    showWhenLoaded(selected);
    spin(animate, then);
    if (!isStacked() && scrollY && root.getBoundingClientRect().bottom > 0) {
      scrollTo(0, 0);
    }
    if (updateUrl) {
      history.replaceState(
        null,
        "",
        location.pathname + location.search + (selected && `#${selected}`),
      );
    }
  }

  /** Stacked layout: the panel is below the wheel, so bring it into view. */
  const revealPanel = () => {
    if (selected && isStacked())
      panel.scrollIntoView({
        behavior: motionAllowed() ? "smooth" : "auto",
        block: "start",
      });
  };

  const readHash = (animate = true) => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id || byId.has(id)) select(id, { updateUrl: false, animate });
  };

  // ── Turning ─────────────────────────────────────────────────

  const middle = (s: SVGGElement) =>
    (Number(s.dataset.from) + Number(s.dataset.to)) / 2;
  let rotation = 0; // in turns, clockwise
  let turning = 0; // the pending animation frame, while the wheel turns
  let wasStacked = isStacked();

  function turnTo(turns: number) {
    rotation = turns;
    rotor.setAttribute(
      "transform",
      `rotate(${(turns * 360).toFixed(3)} ${CENTRE} ${CENTRE})`,
    );
    // Names turn round as they cross the vertical, and arcs the horizontal, so none is ever upside down.
    for (const s of segments) {
      const angle = (middle(s) + turns) * TURN;
      s.classList.toggle("is-lower", Math.cos(angle) < -EPSILON);
      const left = Math.sin(angle) < -EPSILON;
      for (const label of s.querySelectorAll("[data-radial]")) {
        if (label.hasAttribute("transform") === left) continue;
        if (left) label.setAttribute("transform", "rotate(180)");
        else label.removeAttribute("transform");
      }
    }
  }

  /** Brings the selection to face the panel, the short way round; the overview goes back to the start. */
  function spin(animate: boolean, then = () => {}) {
    cancelAnimationFrame(turning);
    turning = 0;
    wasStacked = isStacked();
    const current = byId.get(selected);
    const goal = current
      ? (wasStacked ? REST.stacked : REST.beside) - middle(current)
      : 0;
    const from = rotation;
    const distance = goal - from - Math.round(goal - from);
    const arrive = () => {
      turning = 0;
      turnTo((from + distance) % 1);
      drawLines();
      then();
    };
    if (!animate || !motionAllowed() || Math.abs(distance) < EPSILON)
      return arrive();

    clearTimeout(leaving);
    highlight(null);
    lines.replaceChildren();
    const start = performance.now();
    const ms = SPIN_MS.min + SPIN_MS.perTurn * Math.abs(distance);
    const step = (now: number) => {
      const t = Math.max(0, (now - start) / ms);
      if (t >= 1) {
        lines.classList.add("is-fresh");
        setTimeout(() => lines.classList.remove("is-fresh"), 400);
        return arrive();
      }
      turnTo(from + distance * (1 - (1 - t) ** 3));
      turning = requestAnimationFrame(step);
    };
    turning = requestAnimationFrame(step);
  }

  // ── Connector lines ─────────────────────────────────────────

  function drawLines() {
    if (turning) return; // drawn on arrival
    const view = views.get(selected);
    if (isStacked() || !view) {
      lines.replaceChildren();
      return;
    }
    const notes = [
      ...view.querySelectorAll<HTMLElement>("[data-anchor]"),
    ];
    const frame = lines.getBoundingClientRect();
    const w = wheel.getBoundingClientRect();
    const box = {
      left: w.left - frame.left,
      top: w.top - frame.top,
      bottom: w.bottom - frame.top,
    };
    const column = panel.getBoundingClientRect().left - frame.left;
    const cx = box.left + w.width / 2;
    const cy = box.top + w.height / 2;
    const unit = w.width / (SIZE - 2 * TRIM);
    const rim = RIM * unit;
    const point = (r: number, angle: number) => [
      cx + r * Math.sin(angle),
      cy - r * Math.cos(angle),
    ];

    lines.style.setProperty(
      "--_elapsed",
      `${Math.round(performance.now() - startedAt)}ms`,
    );

    const measure = (note: HTMLElement) => {
      const r = note.getBoundingClientRect();
      const s = byId.get(note.dataset.anchor!)!;
      return {
        left: r.left - frame.left,
        top: r.top - frame.top,
        bottom: r.bottom - frame.top,
        from: Number(s.dataset.from) * TURN,
        to: Number(s.dataset.to) * TURN,
        leaf: isLeaf(s),
      };
    };

    /**
     * The overview. Notes run down the page in the order their branches run
     * round the wheel, so giving each a lane further out than the last keeps
     * the lines from ever crossing.
     */
    const connectAll = (note: HTMLElement, i: number) => {
      const n = measure(note);
      const endY = Math.min(n.top + DROP, n.bottom - DROP);
      if (i === 0) {
        // Leaves the rim level with its note, or as near as its slices allow.
        const level = Math.acos(Math.max(-1, Math.min(1, (cy - endY) / rim)));
        const [x, y] = point(
          rim,
          Math.min(Math.max(level, n.from), n.to, Math.PI / 2),
        );
        return line(i, [x, y], `V${f(endY)}`, [n.left, endY]);
      }
      const angle = (n.from + n.to) / 2;
      const [x, y] = point(rim, angle);
      const under = `V${f(box.bottom + LANE * i)}H${f(column - LANE * (notes.length - i))}V${f(endY)}`;
      // From the upper left, step out past the wheel before going down.
      const out = angle > 1.5 * Math.PI ? `H${f(box.left - LANE * i)}` : "";
      return line(i, [x, y], out + under, [n.left, endY]);
    };

    /** The selection rests level with the wheel's centre, facing the panel. */
    const connectOne = (note: HTMLElement) => {
      const n = measure(note);
      const x = cx + rim + (n.leaf ? LIFT * unit + DOT : 0);
      const endY = Math.max(n.top + DROP, Math.min(cy, n.bottom - DROP));
      const route =
        Math.abs(endY - cy) < 1 ? "" : `H${f(column - GUTTER)}V${f(endY)}`;
      return line(0, [x, cy], route, [n.left, endY]);
    };

    lines.innerHTML = notes.map(selected ? connectOne : connectAll).join("");
  }

  // ── Hover and focus ─────────────────────────────────────────

  let leaving = 0;
  let fromKeyboard = false;
  let clickedAt = { x: -1, y: -1 };
  const highlight = (target: SVGGElement | null) => {
    wheel.classList.toggle("has-hover", !!target);
    for (const s of segments) {
      s.classList.toggle("is-hovered", s === target);
      const [a, b] = [s.dataset.id!, target?.dataset.id ?? ""];
      s.classList.toggle(
        "is-related",
        !!target && (contains(a, b) || contains(b, a)),
      );
    }
  };
  const segmentOf = (e: Event) =>
    (e.target as Element).closest<SVGGElement>(".wheel_segment");

  wheel.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    // The wheel moving under a still pointer is not a hover.
    if (turning || (e.clientX === clickedAt.x && e.clientY === clickedAt.y))
      return;
    clearTimeout(leaving);
    fromKeyboard = false;
    const target = segmentOf(e);
    // A short grace period, so crossing the gaps between rings does not flicker.
    if (target) highlight(target);
    else leaving = window.setTimeout(() => highlight(null), HOVER_OUT_MS);
  });
  wheel.addEventListener("pointerleave", () => {
    clearTimeout(leaving);
    fromKeyboard = false;
    highlight(null);
  });
  wheel.addEventListener("focusin", (e) => {
    const target = segmentOf(e);
    if (!target?.matches(":focus-visible")) return;
    clearTimeout(leaving);
    fromKeyboard = true;
    highlight(target);
  });
  wheel.addEventListener("focusout", () => {
    if (!fromKeyboard) return;
    fromKeyboard = false;
    highlight(null);
  });

  // ── Input ───────────────────────────────────────────────────

  wheel.addEventListener("click", (e) => {
    const id = segmentOf(e)?.dataset.id;
    // The second click of a double click would land on whatever has turned under it.
    if (!id || e.detail > 1) return;
    clickedAt = { x: e.clientX, y: e.clientY };
    // Clicking the current slice again steps back out.
    select(id === selected ? parentOf(id) : id, { then: revealPanel });
  });
  wheel.addEventListener("keydown", (e) => {
    const target = segmentOf(e);
    if (!target || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    select(target.dataset.id!);
  });
  panel.addEventListener("click", (e) => {
    if ((e.target as Element).closest("[data-retry]")) {
      select(selected, { updateUrl: false, animate: false });
      return;
    }
    const target = (e.target as Element).closest<HTMLElement>("[data-go]");
    if (!target) return;
    select(target.dataset.go!);
    revealPanel();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && selected) select(parentOf(selected));
  });
  addEventListener("hashchange", () => readHash());
  addEventListener("scroll", drawLines, { passive: true });
  new ResizeObserver(() => {
    // The panel has moved from beside the wheel to below it, or back.
    if (isStacked() !== wasStacked) spin(false);
    else drawLines();
  }).observe(root);
  document.fonts.ready.then(drawLines);

  readHash(false);
  // The rest right away, so a click never waits.
  for (const id of byId.keys())
    if (!id.includes("/")) loadBranch(id).catch(() => {});
}

const f = (n: number) => n.toFixed(1);

/** A path from the wheel to a note, with a dot at each end. */
function line(
  i: number,
  [x, y]: number[],
  route: string,
  [endX, endY]: number[],
) {
  return (
    `<path d="M${f(x)} ${f(y)}${route}H${f(endX)}" pathLength="1" style="--_i:${i}"/>` +
    `<circle style="--_i:${i}" cx="${f(x)}" cy="${f(y)}" r="${DOT}"/>` +
    `<circle class="end" style="--_i:${i}" cx="${f(endX - DOT)}" cy="${f(endY)}" r="${DOT}"/>`
  );
}
