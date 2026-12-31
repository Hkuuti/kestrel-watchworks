import {useEffect, useRef} from 'react';
import {products, stageMedia} from '../content';
import {clamp, easeOutCubic, pinProgress, range, smoothstep} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {CARDS, HERO_OUT, OUTRO_IN, REMAP, cameraAt, cardAmount, holdAmount} from '../lib/timeline';
import {ChapterRail} from './ChapterRail';
import {HeroCopy} from './HeroCopy';
import {Outro} from './Outro';
import {ProductCard} from './ProductCard';

type Props = {onProgress: (loaded: number) => void; reduced: boolean};

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    const done = () => resolve(img);
    img.decode().then(done, () => (img.complete ? done() : (img.onload = done)));
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
  });
}

export function Stage({onProgress, reduced}: Props) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const section = root.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', {alpha: false})!;

    let benchImg: HTMLImageElement | undefined;
    let gearsImg: HTMLImageElement | undefined;
    let loadedCount = 0;
    let cancelled = false;
    let dirty = true;

    const markLoaded = () => {
      if (cancelled) return;
      loadedCount++;
      onProgress(Math.min(1, loadedCount / 2));
      dirty = true;
    };

    loadImg(stageMedia.workbench)
      .then((img) => {
        benchImg = img;
        markLoaded();
      })
      .catch(markLoaded);

    loadImg(stageMedia.gears)
      .then((img) => {
        gearsImg = img;
        markLoaded();
      })
      .catch(markLoaded);

    let W = 0;
    let H = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const drawCover = (
      img: HTMLImageElement,
      rx: number,
      ry: number,
      rw: number,
      rh: number,
      fx: number,
      fy: number,
      zoom: number,
      alpha: number,
      rotateRad = 0,
    ) => {
      if (alpha <= 0.002) return;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      if (!iw || !ih) return;
      const s = Math.max(rw / iw, rh / ih) * zoom;
      const vw = rw / s;
      const vh = rh / s;
      const sx = clamp(fx * iw - vw / 2, 0, Math.max(0, iw - vw));
      const sy = clamp(fy * ih - vh / 2, 0, Math.max(0, ih - vh));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      if (rotateRad) {
        const cx = rx + rw / 2;
        const cy = ry + rh / 2;
        // Scale the rotated quad so every clip-box corner stays covered at any viewport aspect ratio.
        const coverScale =
          Math.abs(Math.cos(rotateRad)) +
          Math.abs(Math.sin(rotateRad)) * Math.max(rw / rh, rh / rw) +
          0.02;
        ctx.translate(cx, cy);
        ctx.rotate(rotateRad);
        ctx.scale(coverScale, coverScale);
        ctx.drawImage(img, sx, sy, vw, vh, -rw / 2, -rh / 2, rw, rh);
      } else {
        ctx.drawImage(img, sx, sy, vw, vh, rx, ry, rw, rh);
      }
      ctx.restore();
    };

    /** Counter-rotating mechanical calibre rings & tick markers over the macro gear train. */
    const drawCalibreOverlay = (
      rx: number,
      ry: number,
      rw: number,
      rh: number,
      playhead: number,
      gearsMix: number,
    ) => {
      if (gearsMix < 0.04) return;
      const cx = rx + rw * 0.5;
      const cy = ry + rh * 0.5;
      const r = Math.min(rw, rh) * 0.35;
      const angle = reduced ? 0 : playhead * 0.34;
      const counter = reduced ? 0 : -playhead * 0.22;

      ctx.save();
      ctx.strokeStyle = '#d4a857';
      ctx.lineWidth = 1;

      ctx.globalAlpha = gearsMix * 0.3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = gearsMix * 0.22;
      ctx.setLineDash([2, 9]);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.82, angle, angle + Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([6, 12]);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.62, counter, counter + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = gearsMix * 0.36;
      for (let i = 0; i < 24; i++) {
        const a = angle * 0.45 + (i * Math.PI) / 12;
        const inner = i % 6 === 0 ? r * 0.9 : r * 0.955;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
    };

    let playhead = 0;
    let last = performance.now();
    let lastKey = '';
    const cardE = [0, 0, 0];
    const heroEls = () => Array.from(heroRef.current?.querySelectorAll<HTMLElement>('[data-out]') ?? []);
    let heroNodes = heroEls();
    let heroK = -1;
    let outroK = -1;
    let railState = '';
    let hudState = '';

    const styleCard = (el: HTMLElement, e: number, hold: number, side: 'left' | 'right', isMobile: boolean) => {
      const off = (1 - e) * 100;
      el.style.transform = isMobile
        ? `translate3d(0, ${off}%, 0)`
        : `translate3d(${side === 'left' ? -off : off}%, 0, 0)`;
      el.style.visibility = e < 0.002 ? 'hidden' : 'visible';
      el.style.pointerEvents = e > 0.6 ? 'auto' : 'none';

      // Scroll-driven subtle dial tilt + zoom inside the card as the user holds on the watch.
      if (!reduced) {
        const turn = (hold - 0.5) * 4.5;
        const zoom = 1 + 0.045 * smoothstep(hold);
        el.style.setProperty('--watch-turn', `${turn.toFixed(2)}deg`);
        el.style.setProperty('--watch-zoom', zoom.toFixed(4));
      }

      el.querySelectorAll<HTMLElement>('[data-k]').forEach((n, i) => {
        const t = easeOutCubic(clamp((e - 0.18 - i * 0.04) / 0.36));
        n.style.opacity = String(t);
        n.style.transform = `translate3d(0, ${(1 - t) * 18}px, 0)`;
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const {p: u, rect} = pinProgress(section);
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;
      const isMobile = window.innerWidth < 768;

      // Exponentially damped follow prevents micro-stepping at slow scroll speeds.
      const target = REMAP.at(u);
      if (reduced) {
        playhead = target;
      } else {
        const alpha = 1 - Math.exp(-8.5 * dt);
        const diff = target - playhead;
        playhead = Math.abs(diff) < 0.001 ? target : playhead + diff * alpha;
      }

      let active = -1;
      let activeE = 0;
      CARDS.forEach((w, i) => {
        const e = cardAmount(u, w);
        const hold = holdAmount(u, w);
        const el = cardRefs.current[i];
        if (el && (e !== cardE[i] || e > 0.002)) {
          cardE[i] = e;
          styleCard(el, e, hold, w.side, isMobile);
          dirty = true;
        }
        if (e > activeE) {
          activeE = e;
          active = i;
        }
      });

      const hk = range(u, HERO_OUT[0], HERO_OUT[1]);
      if (hk !== heroK) {
        heroK = hk;
        if (!heroNodes.length) heroNodes = heroEls();
        const stagger = 0.35 / Math.max(1, heroNodes.length - 1);
        heroNodes.forEach((n, i) => {
          const k = smoothstep(clamp((hk - i * stagger) / 0.65));
          n.style.opacity = String(1 - k);
          n.style.transform = `translate3d(0, ${(-k * 24).toFixed(1)}px, 0)`;
        });
        if (heroRef.current) heroRef.current.style.visibility = hk >= 1 ? 'hidden' : 'visible';
      }

      const ok = range(u, OUTRO_IN[0], OUTRO_IN[1]);
      if (ok !== outroK && outroRef.current) {
        outroK = ok;
        outroRef.current.style.visibility = ok <= 0 ? 'hidden' : 'visible';
        outroRef.current.querySelectorAll<HTMLElement>('[data-line]').forEach((n, i) => {
          const e = easeOutCubic(clamp((ok - i * 0.16) / 0.72));
          n.style.transform = `translate3d(0, ${(1 - e) * 110}%, 0)`;
        });
        dirty = true;
      }

      const chapter = u < 0.12 || u > 0.9 ? -1 : u < 0.39 ? 0 : u < 0.63 ? 1 : 2;
      const fill = range(u, 0.12, 0.88);
      const rs = `${chapter}|${fill.toFixed(3)}`;
      if (rs !== railState && railRef.current) {
        railState = rs;
        const rail = railRef.current;
        rail.style.opacity = chapter < 0 ? '0' : '1';
        rail.style.setProperty('--fill', fill.toFixed(4));
        rail.querySelectorAll<HTMLElement>('[data-ch]').forEach((n, i) => n.toggleAttribute('data-on', i === chapter));
      }

      if (hudRef.current) {
        const hs = `${playhead.toFixed(1)}|${chapter}`;
        if (hs !== hudState) {
          hudState = hs;
          const phase =
            playhead < 3.5
              ? 'WORKBENCH · OVERVIEW'
              : chapter >= 0
                ? `CALIBRE KW-0${chapter + 1} · GEAR TRAIN`
                : 'RETRACT · BENCH';
          hudRef.current.textContent = `${phase} · ${(playhead * 1.4).toFixed(1)}× MAG`;
        }
      }

      if (!onScreen || !W) return;

      const key = `${playhead.toFixed(3)}|${active}|${activeE.toFixed(4)}|${ok.toFixed(3)}|${u.toFixed(4)}`;
      if (!dirty && key === lastKey) return;
      lastKey = key;
      dirty = false;

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, W, H);

      let rx = 0;
      let ry = 0;
      let rw = W;
      let rh = H;
      if (active >= 0) {
        const card = cardRefs.current[active];
        if (isMobile) {
          rh = H - (card?.offsetHeight ?? H * 0.72) * activeE;
        } else {
          const cw = (card?.offsetWidth ?? W * 0.42) * activeE;
          rw = W - cw;
          if (CARDS[active].side === 'left') rx = cw;
        }
      }

      const {fx, fy, zoom, gearsMix} = cameraAt(playhead);
      const hold = active >= 0 ? holdAmount(u, CARDS[active]) : 0;
      const totalZoom = zoom + 0.05 * activeE + 0.03 * hold * activeE;
      const gearRot = reduced ? 0 : (playhead - 10) * 0.0065;

      if (benchImg) {
        drawCover(benchImg, rx, ry, rw, rh, fx, fy, totalZoom, 1 - gearsMix * 0.92, 0);
      }
      if (gearsImg) {
        const gearZoom = 0.92 + (totalZoom - 1) * 0.65;
        drawCover(gearsImg, rx, ry, rw, rh, fx, fy, gearZoom, gearsMix, gearRot);
      }

      drawCalibreOverlay(rx, ry, rw, rh, playhead, gearsMix * (1 - ok));

      if (ok > 0) {
        ctx.fillStyle = `rgba(6,7,9,${(ok * 0.52).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    };

    const off = onFrame(tick);
    const onResize = () => {
      cardE.fill(-1);
      dirty = true;
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelled = true;
      off();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [onProgress, reduced]);

  return (
    <section ref={root} id="film" aria-label="Kestrel Watchworks — bench to gears film" className="relative h-[1200svh] max-md:h-[1050svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-ink">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgb(6_7_9/0.62))]"
        />
        <div
          ref={hudRef}
          aria-hidden
          className="label pointer-events-none absolute bottom-6 left-5 z-20 text-bone/45 tabular-nums md:left-10 max-md:hidden"
        >
          WORKBENCH · OVERVIEW · 0.0× MAG
        </div>
        <HeroCopy ref={heroRef} />
        <Outro ref={outroRef} />
        {products.map((p, i) => (
          <ProductCard
            key={p.id}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            product={p}
            side={CARDS[i].side}
          />
        ))}
        <ChapterRail ref={railRef} />
      </div>
    </section>
  );
}
