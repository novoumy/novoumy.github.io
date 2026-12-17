import { useCallback, useEffect, useRef, useState } from 'react';
import RetroOverlay from '@/components/RetroOverlay';
import { quotes } from '@/data/quotes';

// Pixel-art die (face showing five), drawn on a grid so it stays crisp at any size.
const PIPS: [number, number][] = [
  [2, 2],
  [8, 2],
  [5, 5],
  [2, 8],
  [8, 8],
];

function PixelDie({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" shapeRendering="crispEdges" className={className}>
      <rect x="0" y="0" width="12" height="12" fill="var(--r-accent)" />
      <rect x="1" y="1" width="10" height="10" fill="var(--r-bg)" />
      {PIPS.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" fill="var(--r-accent)" />
      ))}
    </svg>
  );
}

// How long a rolled quote stays highlighted (keep in sync with the quote-pulse animation in the CSS).
const SPOTLIGHT_MS = 3000;

// The nearest scrollable ancestor (the folder window's content area).
function scrollParent(node: HTMLElement | null): HTMLElement | null {
  for (let el = node?.parentElement ?? null; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) return el;
  }
  return null;
}

// True when (most of) the card is already on screen inside its scroller.
function isOnScreen(card: HTMLElement, scroller: HTMLElement | null): boolean {
  const rect = card.getBoundingClientRect();
  const bounds = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
  const visible = Math.min(rect.bottom, bounds.bottom) - Math.max(rect.top, bounds.top);
  return visible >= Math.min(rect.height, bounds.bottom - bounds.top) * 0.9;
}

// Quote cards in a responsive grid, plus a big centered dice button that
// scrolls to and spotlights a random card for 3 seconds. If the card is off screen, it scrolls there first and only
// starts the highlight once the scrolling has finished.
export default function QuotesView({ onClose }: { onClose: () => void }) {
  const [active, setActive] = useState<number | null>(null);
  const [rolls, setRolls] = useState(0); // bumped on every click, replays the die animation
  const [spots, setSpots] = useState(0); // bumped each time a highlight starts, replays the card animation
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const lastRef = useRef<number | null>(null);
  const cancelPending = useRef<(() => void) | null>(null);

  // The highlight switches itself off after 3s; rolling again restarts the clock.
  useEffect(() => {
    if (spots === 0) return;
    const timer = window.setTimeout(() => setActive(null), SPOTLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [spots]);

  // Drop any scroll we are still waiting on when the view goes away.
  useEffect(() => () => cancelPending.current?.(), []);

  const roll = useCallback(() => {
    if (quotes.length === 0) return;
    cancelPending.current?.();
    cancelPending.current = null;

    let next = Math.floor(Math.random() * quotes.length);
    if (quotes.length > 1) while (next === lastRef.current) next = Math.floor(Math.random() * quotes.length);
    lastRef.current = next;
    setRolls((n) => n + 1);
    setActive(null);

    const card = refs.current[next];
    const highlight = () => {
      cancelPending.current = null;
      setActive(next);
      setSpots((n) => n + 1);
    };
    if (!card) return highlight();

    const scroller = scrollParent(card);
    if (isOnScreen(card, scroller)) return highlight();

    // Off screen: scroll first, then highlight once the scrolling has settled.
    const target: EventTarget = scroller ?? window;
    let settle = 0;
    const done = () => {
      cleanup();
      highlight();
    };
    const arm = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(done, 140); // no scroll movement for a moment = finished
    };
    const cleanup = () => {
      window.clearTimeout(settle);
      target.removeEventListener('scroll', arm);
      target.removeEventListener('scrollend', done);
      cancelPending.current = null;
    };
    target.addEventListener('scroll', arm, { passive: true });
    target.addEventListener('scrollend', done, { once: true });
    cancelPending.current = cleanup;
    arm(); // covers the case where no scrolling happens at all
    card.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);

  return (
    <RetroOverlay label="Quotes log" onClose={onClose} accent="quotes">
      <div className="mb-6 flex justify-center pt-1">
        <button
          type="button"
          onClick={roll}
          data-sfx="roll"
          disabled={quotes.length === 0}
          className="r-btn group !gap-4 !px-6 !py-4 !text-[11px] !shadow-[6px_6px_0_0_var(--shadow)] active:!shadow-none landscape:!text-[12px]"
        >
          <span key={rolls} className={['block', rolls > 0 ? 'die-roll' : ''].join(' ')}>
            <PixelDie className="h-10 w-10" />
          </span>
          <span>[ Roll random quote ]</span>
        </button>
      </div>

      <ul className="grid w-full items-stretch gap-5 pb-4 landscape:gap-8 landscape:grid-cols-[repeat(4,minmax(0,1fr))] portrait:grid-cols-[repeat(2,minmax(0,1fr))] phone:grid-cols-[minmax(0,1fr)]">
        {quotes.map((quote, index) => {
          const isActive = index === active;
          return (
            <li
              key={index}
              ref={(node) => {
                refs.current[index] = node;
              }}
              className="flex"
            >
              <figure
                key={isActive ? `on-${spots}` : 'off'}
                className={[
                  'quote-card r-box flex w-full flex-col transition-opacity duration-300',
                  isActive ? 'quote-pulse' : active !== null ? 'opacity-40' : '',
                ].join(' ')}
              >
                <div className="flex flex-1 flex-col gap-4 px-5 pb-5 pt-4">
                  <span aria-hidden="true" className="r-glow font-pixel text-[26px] leading-none text-primary-hi">
                    &ldquo;
                  </span>
                  <blockquote className="-mt-2 flex-1 text-[27px] leading-[1.25] text-r-text">{quote.text}</blockquote>
                  <span aria-hidden="true" className="r-glow -mb-1 -mt-2 self-end font-pixel text-[26px] leading-none text-primary-hi">
                    &rdquo;
                  </span>
                  <figcaption className="mt-2 font-pixel text-[9px] uppercase leading-[1.6] text-ink">
                    -- {quote.author}
                  </figcaption>
                </div>
              </figure>
            </li>
          );
        })}
      </ul>
    </RetroOverlay>
  );
}
