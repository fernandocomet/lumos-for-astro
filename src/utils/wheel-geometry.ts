import { leavesOf, type WheelEntry } from "@/data/wheel.ts";
import { CENTRE, RIM, RINGS } from "./wheel-size.ts";

const TURN = 2 * Math.PI;
const EPSILON = 1e-6;
/** Every leaf takes one slot, but a branch never gets fewer than this. */
const MIN_SLOTS = 2;
/** Label sizes the wrapping is computed for, and the average glyph width in em. */
const GROUP_SIZE = 13;
const ITEM_SIZE = 12;
/** Small screens: the biggest size a name is drawn at there, on the rim and in the middle. */
const SHORT_ITEM_SIZE = 15;
const SHORT_BRANCH_SIZE = 14;
const GLYPH = 0.56;
const ITEM_GLYPH = 0.52;
const CAPS_GLYPH = 0.78; // uppercase and tracked
const BRANCH_SIZE = 15;
const LINE = 1.2;
const BASELINE = 0.38;

const px = (n: number) => n.toFixed(1);
const at = (r: number, angle: number): [number, number] => [
  CENTRE + r * Math.sin(angle),
  CENTRE - r * Math.cos(angle),
];

function ringSlice(
  [inner, outer]: readonly [number, number],
  from: number,
  to: number,
) {
  const large = to - from > Math.PI ? 1 : 0;
  const p = (r: number, a: number) => at(r, a).map(px).join(",");
  return `M${p(outer, from)} A${outer},${outer} 0 ${large} 1 ${p(outer, to)} L${p(inner, to)} A${inner},${inner} 0 ${large} 0 ${p(inner, from)}Z`;
}

/** Greedy wrap where line i holds capacities[i] characters; null if it cannot fit. */
function fitLines(words: string[], capacities: number[]): string[] | null {
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= capacities[lines.length]) {
      line = next;
      continue;
    }
    if (!line) return null;
    lines.push(line);
    if (
      lines.length >= capacities.length ||
      word.length > capacities[lines.length]
    )
      return null;
    line = word;
  }
  return [...lines, line];
}

export interface TextLine {
  text: string;
  dy: string;
  strong?: boolean;
}
export interface RadialLabel {
  kind: "radial";
  transform: string;
  lines: TextLine[];
}
interface ArcLine {
  id: string;
  path: string;
  text: string;
}
export interface ArcLabel {
  kind: "arc";
  /** Two readings: the script shows whichever is the right way up as the wheel turns. */
  upper: ArcLine[];
  lower: ArcLine[];
}
export interface Segment {
  entry: WheelEntry;
  leaf: boolean;
  path: string;
  /** Angles in turns, clockwise from the top. */
  from: number;
  to: number;
  /** Where it starts: names in the left half are turned round, arcs in the lower half reversed. */
  left: boolean;
  lower: boolean;
  /** Unit vector pointing outwards, for the lift when selected. */
  dx: string;
  dy: string;
  long: RadialLabel | ArcLabel;
  /** Stands in for `long` on small screens, cut to fit; absent when `long` runs along the arc. */
  short?: RadialLabel;
}

function radialLabel(
  r: number,
  angle: number,
  lines: { text: string; strong?: boolean }[],
): RadialLabel {
  const [x, y] = at(r, angle);
  const rotation = (angle * 360) / TURN - 90;
  const first = (-(lines.length - 1) * LINE) / 2 + BASELINE;
  return {
    kind: "radial",
    transform: `translate(${px(x)},${px(y)}) rotate(${px(rotation)})`,
    lines: lines.map((l, i) => ({
      ...l,
      dy: `${(i ? LINE : first).toFixed(2)}em`,
    })),
  };
}

/** A baseline along the arc, reversed for the lower half. */
function arcPath(r: number, from: number, to: number, lower: boolean) {
  const [x0, y0] = at(r, lower ? to : from);
  const [x1, y1] = at(r, lower ? from : to);
  return `M${px(x0)},${px(y0)} A${r},${r} 0 ${to - from > Math.PI ? 1 : 0} ${lower ? 0 : 1} ${px(x1)},${px(y1)}`;
}

const shorten = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

/** Along the arc on as few lines as will hold it, up to three. */
function arcLines(
  entry: WheelEntry,
  [inner, outer]: [number, number],
  from: number,
  to: number,
  lower: boolean,
): ArcLine[] | null {
  const radius = (inner + outer) / 2;
  const direction = lower ? -1 : 1;
  const branch = entry.level === 1;
  const glyph = branch ? BRANCH_SIZE * CAPS_GLYPH : GROUP_SIZE * GLYPH;
  for (let count = 1; count <= (branch ? 1 : 3); count++) {
    const radii = Array.from(
      { length: count },
      (_, i) => radius + ((count - 1) / 2 - i) * GROUP_SIZE * LINE * direction,
    );
    const lines = fitLines(
      entry.name.split(" "),
      radii.map((r) => Math.floor((r * (to - from) - 12) / glyph)),
    );
    if (lines) {
      return lines.map((text, i) => ({
        id: `wheel-arc-${entry.code}-${lower ? "lower" : "upper"}-${i}`,
        path: arcPath(radii[i], from, to, lower),
        text,
      }));
    }
  }
  return null;
}

function segment(entry: WheelEntry, from: number, to: number): Segment {
  const leaf = !entry.children.length;
  const [inner, ringOuter] = RINGS[entry.level - 1];
  // A leaf always reaches the rim, whatever level it is on.
  const outer = leaf ? RIM : ringOuter;
  const mid = (from + to) / 2;
  const room = ([a, b]: [number, number], size = ITEM_SIZE) =>
    Math.floor((b - a - 14) / (size * ITEM_GLYPH));
  // Leaf names line up on the outer ring; one too long for it uses its whole slice.
  const labelRing: [number, number] =
    leaf && entry.name.length <= room(RINGS[2]) ? RINGS[2] : [inner, outer];
  const labelRadius = (labelRing[0] + labelRing[1]) / 2;
  const shortRing: [number, number] =
    entry.level === 1 ? [inner, ringOuter] : RINGS[2];
  const shortSize = entry.level === 1 ? SHORT_BRANCH_SIZE : SHORT_ITEM_SIZE;
  const upper = leaf ? null : arcLines(entry, [inner, outer], from, to, false);
  const lower = leaf ? null : arcLines(entry, [inner, outer], from, to, true);
  const arc: ArcLabel | null = upper && lower && { kind: "arc", upper, lower };

  return {
    entry,
    leaf,
    path: ringSlice([inner, outer], from, to),
    from: from / TURN,
    to: to / TURN,
    left: Math.sin(mid) < -EPSILON,
    lower: Math.cos(mid) < -EPSILON,
    dx: Math.sin(mid).toFixed(3),
    dy: (-Math.cos(mid)).toFixed(3),
    long:
      arc ??
      radialLabel(labelRadius, mid, [
        { text: leaf ? shorten(entry.name, room(labelRing)) : entry.name },
      ]),
    short: arc
      ? undefined
      : radialLabel((shortRing[0] + shortRing[1]) / 2, mid, [
          { text: shorten(entry.name, room(shortRing, shortSize)) },
        ]),
  };
}

/** All segments, in paint order: outermost level first. */
export function buildSegments(branches: WheelEntry[]): Segment[] {
  const slotsOf = (branch: WheelEntry) =>
    Math.max(MIN_SLOTS, leavesOf(branch).length);
  const step = TURN / branches.reduce((sum, b) => sum + slotsOf(b), 0);
  const segments: Segment[] = [];

  const place = (entry: WheelEntry, from: number, to: number) => {
    segments.push(segment(entry, from, to));
    const perLeaf = (to - from) / leavesOf(entry).length;
    let at = from;
    for (const child of entry.children) {
      const end = at + leavesOf(child).length * perLeaf;
      place(child, at, end);
      at = end;
    }
  };
  let at = 0;
  for (const branch of branches) {
    const end = at + slotsOf(branch) * step;
    place(branch, at, end);
    at = end;
  }
  return segments.sort((a, b) => b.entry.level - a.entry.level);
}
