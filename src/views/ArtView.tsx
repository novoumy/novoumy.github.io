import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import FolderBanner from '@/components/FolderBanner';
import PixelIcon from '@/components/PixelIcon';
import RetroOverlay from '@/components/RetroOverlay';
import SmoothIcon from '@/components/SmoothIcon';
import { ArrowUpRight, X } from '@/components/PixelUiIcons';
import { hasSmoothIcon } from '@/lib/smoothIcons';
import { useStage } from '@/lib/useStageScale';
import { artIntro, commissions, type ArtistLink, type Commission } from '@/data/art';
import './art.css';

const pad = (n: number) => String(n).padStart(3, '0');

function LinkGlyph({ icon = 'globe' }: { icon?: ArtistLink['icon'] }) {
  if (icon !== 'mail' && hasSmoothIcon(icon)) return <SmoothIcon name={icon} size={20} className="h-5 w-5 shrink-0" />;
  return <PixelIcon name={icon} size={20} className="h-5 w-5 shrink-0" />;
}

const FOCUSABLE = 'a[href], button:not([disabled])';

// The viewer is always side by side (piece, then artist), on wide and tall screens alike. The piece is sized from its
// own shape to fit this box, the viewer wraps around it, and the whole thing is scaled uniformly to fit the screen.
const PIECE_MAX = { width: 640, height: 760 };
const MODAL_MAX_SCALE = 1.5;

// Pop-up with the finished piece and its artist. Rendered into <body> (like the folder window itself).
function ArtModal({ commission, number, onClose }: { commission: Commission; number: number; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const { phone } = useStage(); // phones: full width, stacked and scrollable instead of shrunk to fit
  const fit = Math.min(PIECE_MAX.width / commission.width, PIECE_MAX.height / commission.height);
  const piece = { width: Math.round(commission.width * fit), height: Math.round(commission.height * fit) };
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
      const next = Math.min(MODAL_MAX_SCALE, availW / fit.offsetWidth, availH / fit.offsetHeight);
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
      className="retro-theme accent-art fixed inset-0 z-[120] flex items-center justify-center overflow-hidden p-3 pb-5 pr-5 sm:p-6 sm:pb-8 sm:pr-8 phone:items-start phone:overflow-y-auto"
      style={{ background: 'rgb(20 10 46 / 0.82)' }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={fitRef} className={phone ? 'my-auto w-full shrink-0' : 'w-max shrink-0'} style={phone ? undefined : { transform: `scale(${scale})`, transformOrigin: 'center center' }}>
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
          <button type="button" data-no-sfx aria-label="Close" className="title-btn title-btn-close flex shrink-0 items-center gap-1.5 px-2.5 py-2 font-pixel text-[8px] uppercase leading-none">
            <X size={13} strokeWidth={3} aria-hidden="true" />
            <span>Close</span>
          </button>
        </header>

        <div className="flex flex-row items-stretch gap-5 p-6 phone:flex-col phone:gap-4 phone:p-4">
          {/* The piece: the frame hugs the image exactly */}
          <div className="shrink-0 self-start border-2 border-edge phone:self-stretch">
            <img
              src={commission.image}
              alt={commission.title ? `${commission.title} by ${artist.name}` : label}
              width={piece.width}
              height={piece.height}
              className="block max-w-none"
              style={phone ? { width: '100%', height: 'auto' } : piece}
            />
          </div>

          {/* The artist */}
          <aside className="flex shrink-0 flex-col gap-4 w-[360px] phone:w-full">
            {/* Commission number: the first thing to read */}
            <p className="flex flex-col items-center gap-3 border-4 border-edge bg-primary px-4 py-4 text-center font-pixel uppercase leading-none text-ink">
              <span className="text-[10px]">Commission</span>
              <span className="text-[32px]">#{pad(number)}</span>
            </p>

            <div className="flex flex-col items-center gap-4 py-1 text-center">
              <img src={artist.avatar} alt={`${artist.name} profile picture`} className="shrink-0 object-cover h-56 w-56 phone:h-40 phone:w-40" />
              <div className="flex min-w-0 max-w-full flex-col gap-3">
                <span className="font-pixel text-[10px] uppercase leading-none text-ink-dim">Artist</span>
                <span className="break-words leading-none text-[38px]">{artist.name}</span>
              </div>
            </div>

            <ul className="mt-auto flex flex-col gap-4">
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

// Art folder: character commissions as framed prints (GIFs loop on their own). Click one for the artist's info.
export default function ArtView({ onClose }: { onClose: () => void }) {
  const { phone } = useStage();
  // Phones: two per row. Each pair splits the row by the pieces' shapes, so both are the same height with no cropping
  // or gaps. "More Soon" counts as a portrait-shaped piece.
  const ratios = [...commissions.map((c) => c.width / c.height), 2 / 3];
  const phoneWidth = (i: number) => {
    const partner = ratios[i % 2 === 0 ? i + 1 : i - 1];
    const share = partner === undefined ? 0.5 : ratios[i]! / (ratios[i]! + partner);
    return `calc((100% - 12px) * ${share} - 0.5px)`;
  };
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const current = openIndex === null ? null : commissions[openIndex];
  const closeModal = useCallback(() => setOpenIndex(null), []);

  return (
    <RetroOverlay label="Art" onClose={onClose} accent="art">
      <div className="flex w-full min-w-0 flex-col gap-6 pb-4">
        {/* Header */}
        <FolderBanner icon="art" title={artIntro.title}>
            <p>{artIntro.text}</p>
          </FolderBanner>

        {/* Gallery */}
        {/* Every piece shares one height and keeps its own width, so mixed shapes line up without cropping. */}
        <ul className="flex w-full flex-wrap items-stretch justify-center landscape:gap-8 landscape:[--art-h:440px] portrait:gap-5 portrait:[--art-h:250px] phone:gap-3">
          {commissions.map((commission, index) => (
            <li
              key={commission.image}
              className="flex"
              style={{ width: phone ? phoneWidth(index) : `calc(var(--art-h) * ${commission.width / commission.height} + 4px)` }}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                aria-haspopup="dialog"
                aria-label={`Open commission ${pad(index + 1)} by ${commission.artist.name}`}
                className="art-card r-box flex w-full flex-col overflow-hidden text-left"
              >
                <img src={commission.image} alt="" decoding="async" width={commission.width} height={commission.height} className="block h-auto w-full border-b-2 border-edge" />
                <span className="block p-2.5 font-pixel text-[9px] leading-[1.6] text-r-text landscape:text-[10px]">
                  by {commission.artist.name}
                </span>
              </button>
            </li>
          ))}

          {/* Placeholder for the next one */}
          <li
            aria-hidden="true"
            style={phone ? { width: phoneWidth(commissions.length), aspectRatio: commissions.length % 2 === 0 ? '2 / 3' : undefined } : undefined}
            className="art-slot flex w-[calc(var(--art-h)*2/3)] items-center justify-center p-4 text-center opacity-70">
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
