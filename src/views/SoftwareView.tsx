import RetroOverlay from '@/components/RetroOverlay';

// Software folder: just a big "coming soon" until there is something to show.
export default function SoftwareView({ onClose }: { onClose: () => void }) {
  return (
    <RetroOverlay label="Software" onClose={onClose} accent="software">
      <div className="flex h-[calc(100dvh-15rem)] min-h-[240px] w-full items-center justify-center">
        <h1 className="r-glow break-words text-center font-pixel text-[28px] uppercase leading-[1.3] sm:text-[36px] md:text-[48px] lg:text-[64px]">
          Coming soon
        </h1>
      </div>
    </RetroOverlay>
  );
}
