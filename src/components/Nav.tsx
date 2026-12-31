import {useEffect, useState} from 'react';
import {brand, nav} from '../content';
import {bagCount, bagStore, useBag, useFlash} from '../lib/bag';

/**
 * Thin top bar in `mix-blend-difference` so it stays legible over both the
 * dark obsidian film stage and the warm bone product cards.
 */
export function Nav() {
  const bag = useBag();
  const flash = useFlash();
  const count = bagCount(bag);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (flash) setBump(flash.at);
  }, [flash]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3 md:px-8 md:pt-4">
      <div className="mx-auto flex h-13 max-w-[1680px] items-center justify-between rounded-full bg-ink/75 px-5 text-bone ring-1 ring-bone/12 backdrop-blur-md md:h-14 md:px-7">
        <a href="#top" className="flex items-baseline gap-3" aria-label={`${brand.fullName} home`}>
          <span className="display text-[20px] tracking-[0.18em] text-bone md:text-[22px]">{brand.name}</span>
          <span className="label text-bone/50 max-md:hidden">{brand.location}</span>
        </a>

        <nav className="flex items-center gap-8 max-md:hidden" aria-label="Primary">
          {nav.map((n) => (
            <a
              key={n}
              href={n === 'Bench Film' ? '#film' : '#collection'}
              className="group relative text-[12.5px] tracking-[0.02em] text-bone/80 transition-colors hover:text-bone"
            >
              {n}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-brass transition-transform duration-500 ease-silk group-hover:origin-left group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <span className="h-4 w-px bg-bone/15 max-md:hidden" />
          <a href="#salon" aria-label="Book a Nairobi salon viewing" className="text-bone/80 hover:text-brass max-md:hidden">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
              <circle cx="8" cy="5.2" r="2.7" />
              <path d="M2.8 14c.6-2.8 2.7-4.3 5.2-4.3s4.6 1.5 5.2 4.3" />
            </svg>
          </a>
          <button
            type="button"
            onClick={() => bagStore.setOpen(true)}
            className="label flex items-center gap-2 text-bone/90 hover:text-brass"
            aria-label={`Open collector case, ${count} piece${count === 1 ? '' : 's'}`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M3 5.5h10l-.8 8.5H3.8L3 5.5Z" />
              <path d="M5.6 5.5V4.4a2.4 2.4 0 0 1 4.8 0v1.1" />
            </svg>
            <span>Case</span>
            <span key={bump} className={`inline-block tabular-nums ${bump ? 'bump' : ''}`}>
              ({count})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
