/** Everything is drawn in a 900-unit square, trimmed evenly when displayed. */
export const SIZE = 900;
export const TRIM = 28;
export const CENTRE = SIZE / 2;
export const CORE_RADIUS = 82;
export const RIM = 404;
/** [inner, outer] radius of the ring for each level. */
export const RINGS: [number, number][] = [
  [88, 162],
  [168, 236],
  [242, RIM],
];
