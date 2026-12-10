import type { CSSProperties } from 'react';
import SpecPixelIcon from '@/components/SpecPixelIcon';
import { ArrowUpRight } from '@/components/PixelUiIcons';
import { specGroups } from '@/siteData';
import './socials.css';
import './specs.css';

// Pixel icon per part, matched on the start of the part's label (so "SSD 1" / "SSD 2" both work).
const PART_ICONS: [prefix: string, icon: string][] = [
  ['cpu', 'cpu'],
  ['cooler', 'cooler'],
  ['gpu', 'gpu'],
  ['mobo', 'mobo'],
  ['ram', 'ram'],
  ['ssd', 'ssd'],
  ['psu', 'psu'],
  ['case', 'case'],
  ['monitor', 'monitor'],
  ['keyboard', 'keyboard'],
  ['mouse', 'mouse'],
  ['mic', 'mic'],
  ['phone', 'phone'],
  ['tablet', 'tablet'],
  ['earbuds', 'earbuds'],
  ['controller', 'controller'],
];

const iconFor = (label: string): string => {
  const key = label.toLowerCase();
  return PART_ICONS.find(([prefix]) => key.startsWith(prefix))?.[1] ?? 'cpu';
};

// Pixel PC tower, 16 x 16 cells: w = wine outline, p = pink case, c = glass / fan, r = rose button, l = blinking LED.
const PC_TOWER = [
  '...##########...',
  '...#pppppppp#...',
  '...#p######p#...',
  '...#p#cccc#p#...',
  '...#p#c##c#p#...',
  '...#p#c##c#p#...',
  '...#p#cccc#p#...',
  '...#p######p#...',
  '...#pppppppp#...',
  '...#p####ppp#...',
  '...#pppppppl#...',
  '...#p####ppp#...',
  '...#pppppppp#...',
  '...#pppwwppp#...',
  '...##########...',
  '...##......##...',
];
const PC_CLASS: Record<string, string> = { '#': 'pc-w', w: 'pc-w', p: 'pc-p', c: 'pc-c', r: 'pc-r', l: 'pc-led' };

function SpecsHero() {
  return (
    <section className="pixel-tile flex items-center gap-4 overflow-hidden bg-surface-2 p-4 sm:gap-6 sm:p-5">
      <div className="camp-scene" aria-hidden="true">
        <span className="camp-star" style={{ left: '14%', top: '16%' }} />
        <span className="camp-star" style={{ left: '78%', top: '10%' }} />
        <span className="camp-star" style={{ left: '60%', top: '30%' }} />
        <svg className="pc-sprite" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
          {PC_TOWER.flatMap((row, y) =>
            [...row].map((ch, x) =>
              PC_CLASS[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} className={PC_CLASS[ch]} /> : null,
            ),
          )}
        </svg>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h1 className="font-pixel text-[13px] uppercase leading-[1.5] tracking-wide sm:text-[18px]">My PC specifications!</h1>
        <p className="text-[19px] leading-[1.1] opacity-80 sm:text-[22px]">Here's all my PC hardware and all my peripherals.</p>
      </div>
    </section>
  );
}

// Retro RPG inventory: one grid of equipment slots per category.
// Every slot is a clean pixel-bordered box with an unboxed pixel icon; no filled icon tiles.
export default function SpecsView() {
  let slotIndex = 0;

  return (
    <div className="flex w-full min-w-0 max-w-full flex-col gap-9 pb-3 max-sm:gap-8">
      <SpecsHero />

      {/* Equipment categories */}
      {specGroups.map((group) => (
        <section key={group.title} className="min-w-0 w-full max-w-full">
          {/* Same divider as the Socials menu */}
          <div className="mb-5 flex items-center gap-3">
            <span aria-hidden="true" className="h-1 flex-1 bg-primary-soft" />
            <h2 className="font-pixel text-[8px] uppercase leading-none">{group.title}</h2>
            <span aria-hidden="true" className="h-1 flex-1 bg-primary-soft" />
          </div>

          <ul className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            {group.parts.map((part) => {
              const i = ++slotIndex;
              return (
                <li key={part.label} className="min-w-0" style={{ ['--i' as string]: i } as CSSProperties}>
                  <a
                    href={part.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${part.name} on ${part.linkLabel}, opens in a new tab`}
                    className="spec-card pixel-tile pixel-tile-interactive group relative box-border flex h-full min-w-0 items-center gap-4 bg-surface-2 p-4 pr-9 outline-none [--card-accent:var(--primary)] hover:bg-primary-soft focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-primary-hi"
                    style={{ ['--i' as string]: i } as CSSProperties}
                  >
                    <SpecPixelIcon name={iconFor(part.label)} size={48} className="spec-icon shrink-0" />

                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <span className="truncate font-pixel text-[8px] uppercase leading-none text-ink-dim">{part.label}</span>
                      <span className="break-words text-[21px] leading-[1.05] [overflow-wrap:anywhere]">{part.name}</span>
                      {part.detail && (
                        <span className="break-words text-[18px] leading-tight opacity-70 [overflow-wrap:anywhere]">{part.detail}</span>
                      )}
                    </span>

                    <ArrowUpRight
                      size={14}
                      aria-hidden="true"
                      className="absolute right-2.5 top-2.5 opacity-60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
