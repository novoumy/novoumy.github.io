import type { ReactNode } from 'react';
import InterestFolderIcon from '@/components/InterestFolderIcon';
import type { InterestId } from '@/siteData';

// Intro banner shared by the folder views: one bordered box with a square icon badge, a bold title and a description.
export default function FolderBanner({
  icon,
  title,
  children,
  className = '',
}: {
  icon: InterestId;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={['pixel-tile flex items-center gap-4 overflow-hidden bg-surface-2 p-4 sm:gap-6 sm:p-5', className].join(' ')}>
      <InterestFolderIcon name={icon} size={96} className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h1 className="font-pixel text-[13px] uppercase leading-[1.5] tracking-wide sm:text-[18px]">{title}</h1>
        <div className="flex flex-col gap-1 text-[19px] leading-[1.1] opacity-80 sm:text-[22px]">{children}</div>
      </div>
    </section>
  );
}
