import { lazy, Suspense, useEffect, type CSSProperties } from 'react';
import InterestFolderIcon from '@/components/InterestFolderIcon';
import { interests, type InterestId } from '@/siteData';
import {
  loadArt,
  loadGames,
  loadMedia,
  loadMusic,
  loadQuotes,
  loadSoftware,
  loadSpecs,
  loadedInterestView,
  type FolderView,
} from '@/lib/preload';
import './interests.css';

// Folder views are code-split and preloaded (idle + on hover), so opening one is
// instant; there is deliberately no loading overlay in the way.
const FOLDERS: Record<InterestId, { View: FolderView; load: () => Promise<unknown> }> = {
  media: { View: lazy(loadMedia), load: loadMedia },
  music: { View: lazy(loadMusic), load: loadMusic },
  games: { View: lazy(loadGames), load: loadGames },
  quotes: { View: lazy(loadQuotes), load: loadQuotes },
  specs: { View: lazy(loadSpecs), load: loadSpecs },
  software: { View: lazy(loadSoftware), load: loadSoftware },
  art: { View: lazy(loadArt), load: loadArt },
};

// Wide-stage positions (px inside the 720 x 340 .hub box; keep in sync with interests.css).
// Two level rows, offset from each other: four folders sit on one line, three sit between them underneath.
const SPOTS: Record<InterestId, [x: number, y: number]> = {
  media: [90, 75],
  games: [270, 75],
  music: [450, 75],
  quotes: [630, 75],
  specs: [180, 250],
  software: [360, 250],
  art: [540, 250],
};

// Interests is a tiny "desktop". On wide screens the seven folders sit in two staggered rows; on narrow
// screens they fall back to the two-column grid. Opening one morphs the main window into the full-size folder
// window; its close button morphs it back.
// Which folder is open lives in the URL hash (see App.tsx), so it survives reloads and can be shared.
interface InterestsViewProps {
  openId: InterestId | null;
  onOpen: (id: InterestId | null) => void;
}

export default function InterestsView({ openId, onOpen }: InterestsViewProps) {
  const setOpenId = onOpen;
  const open = openId ? FOLDERS[openId] : null;
  useEffect(() => {
    if (!openId) return;
    void FOLDERS[openId].load();
  }, [openId]);

  // Closing morphs the folder window back into the main window (App runs the transition).
  const close = () => setOpenId(null);

  // The hub is always rendered in the same spot, so opening/closing a folder never remounts it.
  return (
    <>
      <div className="flex min-h-full flex-col gap-6">
        <p className="hub-prompt leading-none">&gt; select a folder to open //</p>
        <div className="flex flex-1 items-center justify-center max-sm:my-auto min-[860px]:items-start">
          <ul data-stagger className="hub">
            {interests.map((item) => (
              <li
                key={item.id}
                className={`hub-item accent-${item.id} flex justify-center`}
                style={{ ['--x' as string]: `${SPOTS[item.id][0]}px`, ['--y' as string]: `${SPOTS[item.id][1]}px` } as CSSProperties}
              >
                <button
                  type="button"
                  data-no-sfx
                  data-folder-id={item.id}
                  onClick={() => setOpenId(item.id)}
                  onPointerEnter={() => void FOLDERS[item.id].load()}
                  onFocus={() => void FOLDERS[item.id].load()}
                  aria-label={`Open ${item.label}`}
                  className="folder-btn group flex w-full max-w-[150px] flex-col items-center gap-3 outline-none outline-offset-4 focus-visible:outline focus-visible:outline-4"
                >
                  <span className="flex h-[72px] w-[72px] items-center justify-center min-[860px]:h-20 min-[860px]:w-20">
                    <InterestFolderIcon name={item.id} size={80} className="folder-icon h-[72px] w-[72px] min-[860px]:h-20 min-[860px]:w-20" />
                  </span>
                  <span className="folder-label px-2 py-1 font-pixel text-[10px] uppercase leading-none sm:text-[11px]">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {open && openId && <OpenFolder View={loadedInterestView(openId) ?? open.View} onClose={close} />}
    </>
  );
}

// Already-loaded folders render straight away (no Suspense tick), so the morph has real content.
function OpenFolder({ View, onClose }: { View: FolderView; onClose: () => void }) {
  return (
    <Suspense fallback={null}>
      <View onClose={onClose} />
    </Suspense>
  );
}
