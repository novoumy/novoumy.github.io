import { ChevronDown } from '@/components/PixelUiIcons';

/** Arrow seated inside the bottom of a filters area: collapses / expands it. */
export default function FilterHandle({ open, onToggle, controls }: { open: boolean; onToggle: () => void; controls: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? 'Hide filters' : 'Show filters'}
      title={open ? 'Hide filters' : 'Show filters'}
      className={[
        // No border or fill of its own, so it reads as the bottom edge of the filters panel.
        'flex h-7 items-center justify-center text-r-dim hover:bg-primary-soft hover:text-ink',
        'landscape:-mx-8 landscape:-mb-4 portrait:-mx-3 portrait:-mb-3',
        open ? 'landscape:-mt-3 portrait:-mt-2' : 'landscape:-mt-4 portrait:-mt-3',
      ].join(' ')}
    >
      <ChevronDown size={22} strokeWidth={3} aria-hidden="true" className={open ? 'rotate-180' : ''} />
    </button>
  );
}
