import type {MouseEvent} from 'react';

/**
 * Writes smooth 3D perspective tilt (`--rx`, `--ry`, `--rz`) and specular highlight
 * position (`--gx`, `--gy`) directly as CSS variables on the hovered `.watch-stage`
 * container — zero React state re-renders.
 */
export function onWatchMove(e: MouseEvent<HTMLElement>, maxDeg = 8) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const px = (e.clientX - rect.left) / rect.width;
  const py = (e.clientY - rect.top) / rect.height;
  const ry = (px - 0.5) * 2 * maxDeg;
  const rx = (0.5 - py) * 2 * maxDeg;
  const rz = (px - 0.5) * 3.5;

  el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
  el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  el.style.setProperty('--rz', `${rz.toFixed(2)}deg`);
  el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
  el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
}

export function onWatchLeave(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
  el.style.setProperty('--rz', '0deg');
}
