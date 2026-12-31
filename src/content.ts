/**
 * All editorial copy and placeholder collection specs for Kestrel Watchworks.
 * Concept studio in Nairobi — models, specs and pricing are placeholder values.
 */

export const brand = {
  name: 'KESTREL',
  fullName: 'Kestrel Watchworks',
  collection: 'Calibre Series I',
  location: 'Westlands, Nairobi · 1,795 m',
  tagline: 'Bespoke mechanical horology',
};

export const nav = ['Calibres', 'Atelier', 'Bench Film', 'Journal'];

export const hero = {
  headline: [
    [{t: 'Crafted', i: true}, {t: ' in'}],
    [{t: 'Nairobi.'}],
    [{t: 'Built '}, {t: 'for', i: true}, {t: ' centuries.'}],
  ],
  line: 'Hand-regulated mechanical calibres, cased and finished one bench at a time.',
};

export type WatchModel = {
  id: string;
  index: string;
  eyebrow: string;
  name: [string, string];
  material: string;
  description: string;
  image: string;
  specs: [label: string, value: string][];
  price: number;
};

const media = (f: string) => `${import.meta.env.BASE_URL}media/${f}`;

export const stageMedia = {
  workbench: media('workbench.jpg'),
  gears: media('gears.jpg'),
};

export const products: WatchModel[] = [
  {
    id: 'karura-open-heart',
    index: '01',
    eyebrow: 'Calibre KW-01 · Dress',
    name: ['Karura', 'Open-Heart'],
    material: 'Grade-5 Titanium & Burnished Brass',
    description:
      'An obsidian lacquer dial cut open at six o’clock to bare the free-sprung brass balance wheel, framed inside a hand-chamfered 39.5 mm titanium case.',
    image: media('watch-01.jpg'),
    specs: [
      ['Case', '39.5 mm Ti-5'],
      ['Reserve', '72 Hours'],
      ['Rate', '28,800 vph'],
    ],
    price: 6800,
  },
  {
    id: 'aberdare-dual-time',
    index: '02',
    eyebrow: 'Calibre KW-02 · GMT',
    name: ['Aberdare', 'Dual-Time'],
    material: '18K Rose-Bronze & Slate Obsidian',
    description:
      'Engineered for long-haul crossings between East Africa Time and Geneva, pairing an independent jumping hour hand with a warm bronze-gold bezel.',
    image: media('watch-02.jpg'),
    specs: [
      ['Case', '40.5 mm Bronze'],
      ['Complication', 'True GMT'],
      ['Depth', '100 m / 10 bar'],
    ],
    price: 8400,
  },
  {
    id: 'rift-tourbillon',
    index: '03',
    eyebrow: 'Calibre KW-03 · Haute Horlogerie',
    name: ['Rift', 'Tourbillon'],
    material: 'Openworked Rhodium & Brass Train',
    description:
      'Our flagship 60-second flying tourbillon suspended beneath domed sapphire, exposing every hand-bevelled bridge, jewel sink, and barrel wheel.',
    image: media('watch-03.jpg'),
    specs: [
      ['Case', '41.0 mm Steel'],
      ['Escapement', '60s Tourbillon'],
      ['Edition', '12 Pieces / yr'],
    ],
    price: 14900,
  },
];

export const outro = {
  line1: 'Three calibres.',
  line2: ['One ', 'bench.'],
};

export const closing = {
  eyebrow: 'Calibre Series I · Complete Trio',
  title: ['Commission the', 'trilogy'],
  body: 'All three signature calibres regulated as a matched serial set—Karura Open-Heart, Aberdare Dual-Time, and Rift Tourbillon—presented in an oiled East African mvule collector’s chest.',
  setNote: 'Collector’s Trilogy',
};

export const footer = {
  columns: [
    ['Timepieces', ['Calibre Series I', 'Karura Open-Heart', 'Aberdare Dual-Time', 'Rift Tourbillon']],
    ['Atelier', ['Nairobi Bench', 'Bespoke Dials', 'Servicing', 'Book a Salon']],
    ['House', ['Chronometry', 'Press', 'Contact', 'Apprenticeships']],
  ] as [string, string[]][],
  concept:
    'Kestrel Watchworks is an invented concept horology studio in Nairobi. Models, specifications, pricing and generated imagery are placeholders.',
};

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(n);
