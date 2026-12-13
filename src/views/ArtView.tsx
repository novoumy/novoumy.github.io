import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import FolderBanner from '@/components/FolderBanner';
import PixelIcon from '@/components/PixelIcon';
import RetroOverlay from '@/components/RetroOverlay';
import SmoothIcon from '@/components/SmoothIcon';
import { ArrowUpRight, X } from '@/components/PixelUiIcons';
import { hasSmoothIcon } from '@/lib/smoothIcons';
import { artIntro, commissions, type ArtistLink, type Commission } from '@/data/art';
import './art.css';

const pad = (n: number) => String(n).padStart(3, '0');

function LinkGlyph({ icon = 'globe' }: { icon?: ArtistLink['icon'] }) {
  if (icon !== 'mail' && hasSmoothIcon(icon)) return <SmoothIcon name={icon} size={20} className="h-5 w-5 shrink-0" />;
  return <PixelIcon name={icon} size={20} className="h-5 w-5 shrink-0" />;
}

const FOCUSABLE = 'a[href], button:not([disabled])';

// The viewer is always laid out at its desktop size, then scaled down uniformly to fit the screen, so on a phone it keeps
// exactly the same layout, proportions and shape as on desktop instead of re-stacking.
const MODAL_WIDTH = 940;

// Pop-up with the finished piece and its artist. Rendered into <body> (like the folder window itself).
function ArtModal({ commission, number, onClose }: { commission: Commission; number: number; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const { artist } = commission;
  const label = `Commission #${pad(number)} by ${artist.name}`;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });

    // Capture phase on window: runs before the folder window's own Escape / Tab handling, so Escape closes only
    // this pop-up (not the whole folder) and Tab stays inside it.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !ref.current) return;
      event.stopPropagation();
      const nodes = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (nodes.length === 0) return;
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === ref.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  // Fit the fixed-size viewer inside the overlay (minus its padding); never scale up past 1.
  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const fit = fitRef.current;
    if (!overlay || !fit) return;
    const update = () => {
      const style = getComputedStyle(overlay);
      const availW = overlay.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const availH = overlay.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const next = Math.min(1, availW / fit.offsetWidth, availH / fit.offsetHeight);
      setScale((prev) => (Math.abs(prev - next) < 0.001 ? prev : Math.max(next, 0.1)));
    };
    update();
    window.addEventListener('resize', update);
    // offsetWidth/offsetHeight ignore transforms, so observing the layout box can't feed back into the scale.
    const observer = new ResizeObserver(update);
    observer.observe(fit);
    return () => {
      window.removeEventListener('resize', update);
      observer.disconnect();
    };
  }, []);

  return createPortal(
    <div
      ref={overlayRef}
      className="retro-theme accent-art fixed inset-0 z-[120] flex items-center justify-center overflow-hidden p-3 pb-5 pr-5 sm:p-6 sm:pb-8 sm:pr-8"
      style={{ background: 'rgb(20 10 46 / 0.82)' }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={fitRef} className="shrink-0" style={{ width: MODAL_WIDTH, transform: `scale(${scale})`, transformOrigin: 'center center' }}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="art-modal pixel-frame flex w-full flex-col bg-surface text-ink outline-none"
      >
        {/* The whole bar closes the viewer; the Close button's click (mouse or keyboard) bubbles up to it. */}
        <header data-no-sfx onClick={onClose} className="r-titlebar flex shrink-0 cursor-pointer items-center justify-between gap-3 px-5 py-3 hover:brightness-110">
          <h2 className="min-w-0 truncate text-[13px] uppercase">&gt; Art viewer</h2>
          <button type="button" data-no-sfx aria-label="Close" className="r-close shrink-0">
            <X size={13} strokeWidth={3} aria-hidden="true" />
            <span>Close</span>
          </button>
        </header>

        <div className="flex flex-row items-start gap-5 p-6">
          {/* The piece */}
          <div className="flex min-w-0 flex-1 justify-center">
            <div className="w-fit max-w-full border-2 border-edge bg-white">
            <img
              src={commission.image}
              alt={commission.title ? `${commission.title} by ${artist.name}` : label}
              className="block max-h-[760px] w-auto max-w-full object-contain"
            />
            </div>
          </div>

          {/* The artist */}
          <aside className="flex w-[360px] shrink-0 flex-col gap-4">
            {/* Commission number: the first thing to read */}
            <p className="flex flex-col items-center gap-3 border-4 border-edge bg-primary px-4 py-4 text-center font-pixel uppercase leading-none text-ink">
              <span className="text-[10px]">Commission</span>
              <span className="text-[32px]">#{pad(number)}</span>
            </p>

            <div className="flex flex-col items-center gap-4 py-1 text-center">
              <img src={artist.avatar} alt={`${artist.name} profile picture`} className="h-56 w-56 shrink-0 object-cover" />
              <div className="flex min-w-0 max-w-full flex-col gap-3">
                <span className="font-pixel text-[10px] uppercase leading-none text-ink-dim">Artist</span>
                <span className="break-words text-[38px] leading-none">{artist.name}</span>
              </div>
            </div>

            <ul className="flex flex-col gap-4">
              {artist.links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="art-link">
                    <LinkGlyph icon={link.icon} />
                    <span className="min-w-0 flex-1 truncate text-left">{link.label}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            {(commission.title || commission.year) && (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 font-pixel text-[8px] uppercase leading-none text-ink-dim">
                {commission.title && <span>{commission.title}</span>}
                {commission.year && <span>{commission.year}</span>}
              </p>
            )}
          </aside>
        </div>
      </div>
      </div>
    </div>,
    document.body,
  );
}

// Art folder: character commissions as framed prints. Click one for the artist's info.
export default function ArtView({ onClose }: { onClose: () => void }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const current = openIndex === null ? null : commissions[openIndex];
  const closeModal = useCallback(() => setOpenIndex(null), []);

  return (
    <RetroOverlay label="Art" onClose={onClose} accent="art">
      <div className="flex w-full min-w-0 flex-col gap-8 pb-4">
        {/* Header */}
        <FolderBanner icon="art" title={artIntro.title}>
            <p>{artIntro.text}</p>
          </FolderBanner>

        {/* Gallery */}
        <ul className="grid w-full items-start gap-6 [grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))] lg:gap-8">
          {commissions.map((commission, index) => (
            <li key={commission.image} className="flex">
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                aria-haspopup="dialog"
                aria-label={`Open commission ${pad(index + 1)} by ${commission.artist.name}`}
                className="art-card r-box flex w-full flex-col overflow-hidden text-left"
              >
                <img src={commission.image} alt="" loading="lazy" decoding="async" className="block h-auto w-full border-b-2 border-edge bg-white" />
                <span className="block p-2.5 font-pixel text-[9px] leading-[1.6] text-r-text sm:p-3 sm:text-[10px] lg:p-4 lg:text-[13px]">
                  by {commission.artist.name}
                </span>
              </button>
            </li>
          ))}

          {/* Placeholder for the next one */}
          <li aria-hidden="true" className="art-slot flex min-h-[200px] items-center justify-center self-stretch p-4 text-center opacity-70">
            <span className="text-[22px] leading-none">More Soon?</span>
          </li>
        </ul>
      </div>

      {current && openIndex !== null && (
        <ArtModal commission={current} number={openIndex + 1} onClose={closeModal} />
      )}
    </RetroOverlay>
  );
}
