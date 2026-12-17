import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from '@/components/PixelUiIcons';
import SoundToggle from '@/components/SoundToggle';
import { useStage } from '@/lib/useStageScale';
import type { InterestId } from '@/siteData';

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

interface RetroOverlayProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
  toolbar?: ReactNode | undefined;
  accent?: InterestId | undefined;
  onBack?: (() => void) | undefined;
}

// A folder window follows the same strict two-layout system as the main window (see src/lib/useStageScale.ts):
//
//   landscape  4:3  - 792 x 594 window, used on wide screens
//   portrait   3:4  - 412 x 549 window, used on narrow / tall screens
//
// The window is a fixed-size stage that is scaled uniformly (CSS zoom, see computeFolderScale) to fill the screen, so
// nothing stretches, and the content inside
// (grids, cards, toolbars) is laid out for that one fixed size. Views pick their layout with the `landscape:` /
// `portrait:` Tailwind variants. Only the content area scrolls.
//
// The overlay is still rendered through a portal into <body>: the main stage is hidden while a folder is open.
export default function RetroOverlay({ label, onClose, children, toolbar, accent, onBack }: RetroOverlayProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const { mode, folderScale, phone } = useStage();
  // Phone windows fill the screen's height (in unscaled px: minus outer gaps, top margin and shadow room).
  const phoneHeight = phone ? (window.innerHeight - 24) / folderScale - 12 : undefined;
  const portrait = mode === 'portrait';

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.blur();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        (onBack ?? onClose)();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const nodes = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (node) => !node.closest('[inert]'),
        );
        if (nodes.length === 0) return;
        const first = nodes[0]!;
        const last = nodes[nodes.length - 1]!;
        const active = document.activeElement;
        if (event.shiftKey && (active === first || active === dialogRef.current)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, onBack]);

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className={[
        'retro-theme r-desk folder-desk fixed inset-0 z-[100] flex h-dvh w-screen items-center justify-center overflow-hidden outline-none',
        accent ? `accent-${accent}` : '',
      ].join(' ')}
    >
      {/* Same footprint as the stage in App.tsx (window + room for its drop shadow), scaled uniformly to fit. */}
      <div className={['shrink-0 pb-2 pr-2', phone ? 'w-[428px]' : portrait ? 'w-[712px]' : 'w-[1608px]'].join(' ')} style={{ zoom: folderScale }}>
        <div
          className={[
            'r-window pixel-frame animate-overlay-in relative mt-1 flex min-h-0 flex-col bg-[var(--r-bg,var(--surface))]',
            phone ? '' : portrait ? 'aspect-[7/10]' : 'aspect-[40/31]',
          ].join(' ')}
          style={{ height: phoneHeight }}
        >
          <header className="r-titlebar flex shrink-0 items-center justify-between gap-3 landscape:px-5 landscape:py-3 portrait:px-3 portrait:py-2.5">
            <div onClick={onClose} className="flex min-w-0 cursor-pointer items-center gap-3">
              <h2 className="min-w-0 truncate uppercase landscape:text-[13px] portrait:text-[10px]">
                <button
                  type="button"
                  data-no-sfx
                  aria-label={`Close ${label.toLowerCase()}`}
                  className="cursor-pointer truncate border-0 bg-transparent p-0 text-left uppercase text-ink outline-none [font:inherit] focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-4"
                >
                  &gt; {label}
                </button>
              </h2>
            </div>
            <div className="relative z-30 flex shrink-0 items-center gap-2">
              <SoundToggle className="flex" variant="folder" />
              <button
                type="button"
                data-no-sfx
                onClick={onClose}
                aria-label={`Close ${label.toLowerCase()}`}
                className="title-btn title-btn-close flex h-11 w-11 portrait:h-10 portrait:w-10 shrink-0 items-center justify-center"
              >
                <X size={22} strokeWidth={3} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Raised above the scrolling body so a dropdown panel (portrait filters, sort menu) can overlap it. */}
          {toolbar && (
            <div className="relative z-20 shrink-0 border-b-4 border-line bg-r-panel landscape:px-8 landscape:py-4 portrait:px-3 portrait:py-3">
              {toolbar}
            </div>
          )}

          <div className="relative flex min-h-0 flex-1">
            <div
              data-side="closed"
              className="pixel-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain bg-r-bg landscape:px-8 landscape:pb-8 landscape:pt-6 portrait:px-3 portrait:pb-5 portrait:pt-4"
            >
              <div className="min-w-0 w-full max-w-full">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
