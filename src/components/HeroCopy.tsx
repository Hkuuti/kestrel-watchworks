import {type Ref} from 'react';
import {formatPrice, hero, products} from '../content';
import {onWatchLeave, onWatchMove} from '../lib/tilt';

export function HeroCopy({ref}: {ref?: Ref<HTMLDivElement>}) {
  const flagship = products[2];
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 z-10">
      <div
        data-out
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(62%_72%_at_0%_20%,rgb(6_7_9/0.78),transparent_70%),radial-gradient(48%_38%_at_0%_100%,rgb(6_7_9/0.72),transparent_75%)]"
      />

      <div className="absolute inset-x-0 top-0 mx-auto max-w-[1680px] px-5 pt-[clamp(112px,18vh,196px)] md:px-10">
        <p data-out className="label mb-4 text-brass">
          Nairobi Atelier · 01°16′S 36°48′E
        </p>
        <h1 className="display text-bone max-md:text-[clamp(40px,10.2vw,60px)] md:text-[clamp(56px,5.2vw,96px)]">
          {hero.headline.map((line, li) => (
            <span key={li} data-out className="block">
              {line.map((part, pi) =>
                part.i ? (
                  <em key={pi} className="pr-[0.04em] text-brass">
                    {part.t}
                  </em>
                ) : (
                  <span key={pi} className="uppercase">
                    {part.t}
                  </span>
                ),
              )}
            </span>
          ))}
        </h1>
      </div>

      <div className="relative mx-auto flex h-full max-w-[1680px] items-end justify-between gap-10 px-5 pb-8 md:px-10 md:pb-12">
        <div data-out className="max-w-[34ch]">
          <p className="text-[14px] leading-[1.55] text-bone/85 md:text-[15px]">{hero.line}</p>
          <p className="label mt-3 text-brass/80">Scroll to enter the calibre ↓</p>
        </div>

        <div data-out className="pointer-events-auto flex shrink-0 items-center gap-4 max-md:hidden">
          <div className="text-right">
            <p className="label text-bone/55">N°{flagship.index}</p>
            <p className="mt-1.5 text-[14px] font-medium text-bone">{flagship.name.join(' ')}</p>
            <p className="display mt-1 text-[22px] text-brass tabular-nums">{formatPrice(flagship.price)}</p>
          </div>
          <div
            onMouseMove={(e) => onWatchMove(e, 10)}
            onMouseLeave={onWatchLeave}
            className="watch-stage size-[104px] overflow-hidden rounded-[22px] bg-ink-3 ring-1 ring-bone/15 shadow-[0_24px_60px_-18px_rgb(212_168_87/0.25)]"
          >
            <div className="watch-tilt h-full w-full">
              <img src={flagship.image} alt="" className="watch-idle-turn h-full w-full scale-[1.12] object-cover" />
            </div>
            <div className="watch-sheen pointer-events-none absolute inset-0" aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
