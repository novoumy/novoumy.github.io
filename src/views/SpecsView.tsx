import FolderBanner from '@/components/FolderBanner';
import RetroOverlay from '@/components/RetroOverlay';
import SpecPixelIcon from '@/components/SpecPixelIcon';
import { ArrowUpRight } from '@/components/PixelUiIcons';
import { specGroups, type SpecPart } from '@/siteData';
import './socials.css';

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

// One part, boxed so each item reads as its own button.
function SpecRow({ part }: { part: SpecPart }) {
  return (
    <li className="flex min-w-0">
      <a
        href={part.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${part.name} on ${part.linkLabel}, opens in a new tab`}
        className="spec-card r-box r-box-hover group flex h-[88px] w-full items-center gap-3 p-3 phone:h-auto phone:min-h-[88px]"
      >
        <SpecPixelIcon name={iconFor(part.label)} size={32} className="spec-icon shrink-0" />

        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-center gap-2 font-pixel text-[8px] uppercase leading-none text-ink-dim">
            {part.label}
            <ArrowUpRight size={10} aria-hidden="true" className="opacity-50 group-hover:opacity-100" />
          </span>
          <span className="truncate phone:whitespace-normal phone:break-words text-[20px] leading-[1.05]">{part.name}</span>
          {part.detail && <span className="truncate phone:whitespace-normal phone:break-words text-[16px] leading-tight text-ink-dim">{part.detail}</span>}
        </span>
      </a>
    </li>
  );
}

// Specs folder: an intro card (same style as Media and Music), then every part grouped by category.
export default function SpecsView({ onClose }: { onClose: () => void }) {
  return (
    <RetroOverlay label="Specs" onClose={onClose} accent="specs">
      <div className="flex w-full min-w-0 max-w-full flex-col gap-8 pb-3">
        <FolderBanner icon="specs" title="PC setup">
          <p>these are the specs of my PC setup and my Peripherals!!</p>
        </FolderBanner>

        {specGroups.map((group) => (
          <section key={group.title} className="w-full min-w-0">
            <h2 className="mb-4 font-pixel text-[11px] uppercase leading-[1.5] landscape:text-[12px]">&gt; {group.title}</h2>
            <ul className="grid min-w-0 gap-3 landscape:grid-cols-[repeat(4,300px)] landscape:gap-5 portrait:grid-cols-[repeat(2,minmax(0,1fr))] phone:grid-cols-[minmax(0,1fr)]">
              {group.parts.map((part) => (
                <SpecRow key={part.label} part={part} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </RetroOverlay>
  );
}
