import {createRemap, type Beat} from './timeRemap';
import {clamp, easeOutCubic, range} from './math';

/**
 * Scroll-driven horology camera timeline (0–20s virtual camera progression):
 *  0–5s   : workbench overview → push-in toward the open caseback
 *  5–10s  : dive into the exposed mechanical gears → hold on Calibre KW-01 (card 01)
 * 10–15s  : pan across balance wheel & gear train → hold on Calibre KW-02 (card 02)
 * 15–20s  : macro escapement & tourbillon bridge → hold on Calibre KW-03 (card 03)
 * 20→0s   : fast cinematic pull-back to the workbench wide shot for the outro
 */

export const DURATION = 20;

export const BEATS: Beat[] = [
  [0, 0],
  [0.055, 0],
  [0.16, 5],
  [0.25, 10],
  [0.39, 10], // hold — Karura Open-Heart
  [0.49, 15],
  [0.63, 15], // hold — Aberdare Dual-Time
  [0.73, DURATION],
  [0.87, DURATION], // hold — Rift Tourbillon
  [0.955, 0], // rewind to workbench wide shot
  [1, 0],
];

export const REMAP = createRemap(BEATS, DURATION);

export type CardWindow = {inA: number; inB: number; outA: number; outB: number; side: 'left' | 'right'};

export const CARDS: CardWindow[] = [
  {inA: 0.262, inB: 0.296, outA: 0.362, outB: 0.388, side: 'left'},
  {inA: 0.502, inB: 0.536, outA: 0.602, outB: 0.628, side: 'right'},
  {inA: 0.742, inB: 0.776, outA: 0.842, outB: 0.868, side: 'left'},
];

/** 0 → 1 as the card slides in (eased out), 1 → 0 as it leaves (eased in). */
export function cardAmount(u: number, w: CardWindow): number {
  if (u <= w.inA || u >= w.outB) return 0;
  if (u < w.inB) return easeOutCubic(range(u, w.inA, w.inB));
  if (u <= w.outA) return 1;
  const t = range(u, w.outA, w.outB);
  return 1 - t * t * t;
}

export const holdAmount = (u: number, w: CardWindow) => clamp((u - w.inA) / (w.outB - w.inA));

export const HERO_OUT: [number, number] = [0.006, 0.07];
export const OUTRO_IN: [number, number] = [0.93, 0.975];

/** Focal points + camera zoom for each beat in the workbench → gears camera move. */
export const FOCAL: [t: number, x: number, y: number, zoom: number, gearsMix: number][] = [
  [0, 0.5, 0.5, 1.0, 0.0],
  [5, 0.52, 0.46, 1.55, 0.22],
  [10, 0.46, 0.48, 1.24, 1.0],
  [15, 0.56, 0.44, 1.48, 1.0],
  [20, 0.42, 0.54, 1.72, 1.0],
];

export function cameraAt(t: number): {fx: number; fy: number; zoom: number; gearsMix: number} {
  let i = 0;
  while (i < FOCAL.length - 2 && t > FOCAL[i + 1][0]) i++;
  const [t0, x0, y0, z0, g0] = FOCAL[i];
  const [t1, x1, y1, z1, g1] = FOCAL[i + 1];
  const k = clamp((t - t0) / (t1 - t0));
  const e = k * k * (3 - 2 * k);
  return {
    fx: x0 + (x1 - x0) * e,
    fy: y0 + (y1 - y0) * e,
    zoom: z0 + (z1 - z0) * e,
    gearsMix: g0 + (g1 - g0) * e,
  };
}
