import {useState, type Ref} from 'react';
import {brand, formatPrice, products, type WatchModel} from '../content';
import {bagStore} from '../lib/bag';
import {onWatchLeave, onWatchMove} from '../lib/tilt';

type Props = {product: WatchModel; side: 'left' | 'right'; ref?: Ref<HTMLElement>};

export function ProductCard({product, side, ref}: Props) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const add = () => {
    bagStore.add(product.id, qty);
    bagStore.flash(product.id);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2400);
  };

  return (
    <aside
      ref={ref}
      aria-label={`${product.name.join(' ')} — reserve timepiece`}
      style={{visibility: 'hidden'}}
      className={`absolute z-30 flex flex-col bg-bone text-ink will-change-transform
        max-md:inset-x-0 max-md:bottom-0 max-md:h-[74svh] max-md:rounded-t-[26px] max-md:px-5 max-md:pt-4 max-md:pb-4
        md:inset-y-0 md:w-[clamp(420px,41vw,640px)] md:px-[clamp(28px,3vw,52px)] md:pt-24 md:pb-[clamp(20px,3vh,36px)]
        ${side === 'left' ? 'md:left-0' : 'md:right-0'}`}
    >
      <div data-k className="label flex items-center justify-between text-ink/45">
        <span>
          N°{product.index} <span className="text-ink/25">/ 0{products.length}</span>
        </span>
        <span>{brand.collection}</span>
      </div>

      <div className="mt-[clamp(10px,2.2vh,24px)] max-md:mt-2">
        <div className="min-w-0 flex-1">
          <p data-k className="label text-brass-deep">
            {product.eyebrow}
          </p>
          <h3 data-k className="display mt-1.5 text-[clamp(38px,4vw,72px)] max-md:text-[32px]">
            {product.name[0]} <em>{product.name[1]}</em>
          </h3>
          <p data-k className="mt-1.5 text-[13px] font-medium text-ink/70 max-md:text-[12px]">
            {product.material}
          </p>
        </div>
      </div>

      <p data-k className="mt-3 max-w-[46ch] text-[13px] leading-[1.55] text-ink/60 max-md:mt-2 max-md:line-clamp-2 max-md:text-[12px]">
        {product.description}
      </p>

      <figure
        data-k
        onMouseMove={(e) => onWatchMove(e, 9)}
        onMouseLeave={onWatchLeave}
        className="watch-stage relative mt-[clamp(12px,2.2vh,24px)] min-h-[120px] flex-1 overflow-hidden rounded-[22px] bg-ink-2 max-md:mt-2.5"
      >
        <div
          className="watch-tilt absolute inset-0"
          style={{transform: 'rotate(calc(var(--watch-turn, 0deg))) scale(var(--watch-zoom, 1))'}}
        >
          <img
            src={product.image}
            alt={`${product.name.join(' ')}, ${product.material}`}
            className="watch-idle-turn h-full w-full scale-[1.06] object-cover"
          />
        </div>
        <div className="watch-sheen pointer-events-none absolute inset-0" aria-hidden />
        <figcaption className="label pointer-events-none absolute bottom-3 left-4 text-bone/70">Nairobi · Regulated</figcaption>
        <span className="label pointer-events-none absolute top-3 right-4 text-bone/70">{product.index}</span>
      </figure>

      <dl data-k className="mt-4 grid grid-cols-3 gap-3 border-t border-ink/10 pt-3 max-md:mt-2.5 max-md:pt-2.5">
        {product.specs.map(([k, v]) => (
          <div key={k}>
            <dt className="label text-ink/45">{k}</dt>
            <dd className="mt-1 text-[12.5px] font-medium tabular-nums max-md:text-[11.5px]">{v}</dd>
          </div>
        ))}
      </dl>

      <div data-k className="mt-4 flex items-center gap-3 max-md:mt-3 max-md:gap-2">
        <button
          type="button"
          onClick={add}
          className="glint relative label h-12 flex-1 rounded-full bg-ink px-5 text-bone transition-colors duration-500 hover:bg-graphite max-md:h-11 max-md:px-4"
        >
          <span className="relative z-10 inline-flex items-center gap-2">
            {added ? (
              <>
                <span className="inline-block size-1.5 rounded-full bg-brass" /> Reserved
              </>
            ) : (
              'Reserve piece'
            )}
          </span>
        </button>
        <div className="label flex h-12 items-center rounded-full border border-ink/15 text-ink/70 max-md:h-11">
          <button type="button" aria-label="Decrease quantity" className="h-full px-3.5" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            −
          </button>
          <span className="w-4 text-center tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button type="button" aria-label="Increase quantity" className="h-full px-3.5" onClick={() => setQty((q) => Math.min(9, q + 1))}>
            +
          </button>
        </div>
        <p className="display ml-1 text-[clamp(26px,2.2vw,36px)] tabular-nums whitespace-nowrap">{formatPrice(product.price * qty)}</p>
      </div>
    </aside>
  );
}
