import RetroOverlay from '@/components/RetroOverlay';

// Software folder: just a big "coming soon" until there is something to show.
export default function SoftwareView({ onClose }: { onClose: () => void }) {
  return (
    <RetroOverlay label="Software" onClose={onClose} accent="software">
      <div className="flex w-full items-center justify-center landscape:h-[440px] portrait:h-[400px]">
        <h1 className="r-glow break-words text-center font-pixel uppercase leading-[1.3] landscape:text-[52px] portrait:text-[28px]">
          Coming soon
        </h1>
      </div>
    </RetroOverlay>
  );
}
