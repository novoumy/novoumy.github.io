import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { audio } from '@/siteData';
import { playSfx, setSfxLevel, setSfxMuted, sfxForElement, unlockSfxAudio } from '@/audio/sfx';

// Slider scale 0..200. Real output = slider * 0.003, so 50 (the default) is 15%, 100 is 30% and 200 is 60%.
export const VOLUME_MIN = 0;
export const VOLUME_MAX = 200;
export const VOLUME_DEFAULT = 50;
const VOLUME_KEY = 'novoumy:volume:v2' // new scale, so levels saved on the old one are ignored;

const GAIN_PER_STEP = 0.003;

// Slider value -> real volume for both the music and the UI sounds.
const toGain = (value: number) => Math.min(1, Math.min(VOLUME_MAX, Math.max(VOLUME_MIN, value)) * GAIN_PER_STEP);

function loadVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    const value = raw === null ? NaN : Number(raw);
    if (Number.isFinite(value)) return Math.min(VOLUME_MAX, Math.max(VOLUME_MIN, Math.round(value)));
  } catch {
    // Storage can be unavailable (private mode); fall back to the default.
  }
  return VOLUME_DEFAULT;
}

interface AudioContextValue {
  muted: boolean;
  toggleMuted: () => void;
  // Slider value, 0..200 (see above). Setting it above 0 also unmutes.
  volume: number;
  setVolume: (percent: number) => void;
  // The music library pauses the looping background track while its own player is open.
  setBgmSuppressed: (suppressed: boolean) => void;
  // True while the browser is refusing to autoplay and is waiting for a tap/click.
  blocked: boolean;
}

const AudioStateContext = createContext<AudioContextValue | null>(null);

const SFX_TARGETS = 'button, a, select, [role="tab"], [data-sfx]';
const SFX_OPT_OUT = '[data-no-sfx]';

export function AudioProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState(false);
  // Browsers refuse sound until the first interaction, so start in the "tap anywhere" state.
  const [blocked, setBlocked] = useState(true);
  const [volume, setVolumeState] = useState(loadVolume);
  const mutedRef = useRef(muted);
  const volumeRef = useRef(volume);
  const suppressedRef = useRef(false);
  const syncRef = useRef<() => void>(() => {});
  const bgmRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    mutedRef.current = muted;
    setSfxMuted(muted);
    if (bgmRef.current) bgmRef.current.muted = muted;
  }, [muted]);

  useEffect(() => {
    volumeRef.current = volume;
    setSfxLevel(toGain(volume));
    if (bgmRef.current) bgmRef.current.volume = toGain(volume);
    try {
      window.localStorage.setItem(VOLUME_KEY, String(volume));
    } catch {
      // ignore
    }
  }, [volume]);

  useEffect(() => {
    const bgm = new Audio(audio.bgmSrc);
    bgm.loop = true;
    bgm.preload = 'none'; // nothing is downloaded until the visitor interacts and the music actually starts
    bgm.volume = toGain(volumeRef.current);
    bgm.muted = mutedRef.current;
    bgmRef.current = bgm;

    // Music should only play while the page is visible AND the window is focused.
    let visible = document.visibilityState === 'visible';
    let focused = true;

    const sync = () => {
      if (suppressedRef.current) {
        bgm.pause();
      } else if (visible && focused) {
        // Rejected when the browser still blocks autoplay; a later gesture retries.
        bgm.play().catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'NotAllowedError') setBlocked(true);
        });
      } else {
        bgm.pause();
      }
    };

    syncRef.current = sync;

    // Autoplay is blocked until the visitor really interacts with the page. Only
    // some events count as that (pointerdown/touchstart on mobile do not), so we
    // listen to all of them and keep listening: the handler is a cheap no-op once
    // the music is playing, and it also recovers playback if the browser
    // suspended it while the page was in the background.
    const gestures = ['pointerdown', 'mousedown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'] as const;
    const onGesture = () => {
      unlockSfxAudio();
      if (bgm.paused) sync();
    };
    gestures.forEach((name) => window.addEventListener(name, onGesture, { capture: true, passive: true }));

    const onVisibility = () => {
      visible = document.visibilityState === 'visible';
      sync();
    };
    const onFocus = () => {
      focused = true;
      sync();
    };
    const onBlur = () => {
      focused = false;
      sync();
    };
    // Leaving the site (closing the tab, navigating away, reloading) always stops the music.
    const onPageHide = () => bgm.pause();
    const onPageShow = () => {
      visible = document.visibilityState === 'visible';
      sync();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onFocus);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('beforeunload', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    // If the first play() raced with loading, try again once data is ready.
    bgm.addEventListener('canplay', sync);
    const onPlaying = () => setBlocked(false);
    bgm.addEventListener('playing', onPlaying);

    sync();

    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const control = target?.closest(SFX_TARGETS);
      if (!control || control.closest(SFX_OPT_OUT) || mutedRef.current || volumeRef.current <= 0) return;
      const { kind, step } = sfxForElement(control);
      playSfx(kind, step);
    };
    document.addEventListener('click', onClick, true);

    return () => {
      gestures.forEach((name) => window.removeEventListener(name, onGesture, { capture: true }));
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('beforeunload', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
      bgm.removeEventListener('canplay', sync);
      bgm.removeEventListener('playing', onPlaying);
      document.removeEventListener('click', onClick, true);
      bgm.pause();
      bgmRef.current = null;
    };
  }, []);

  // Unmuting from a 0% slider would still be silent, so restore the baseline.
  const toggleMuted = () => {
    if (muted && volume === 0) setVolumeState(VOLUME_DEFAULT);
    setMuted((value) => !value);
  };

  const setBgmSuppressed = (suppressed: boolean) => {
    suppressedRef.current = suppressed;
    syncRef.current();
  };

  const setVolume = (percent: number) => {
    setVolumeState(Math.min(VOLUME_MAX, Math.max(VOLUME_MIN, Math.round(percent))));
    if (percent > 0) setMuted(false);
  };

  return (
    <AudioStateContext.Provider value={{ muted, toggleMuted, volume, setVolume, setBgmSuppressed, blocked }}>
      {children}
    </AudioStateContext.Provider>
  );
}

export function useAudio() {
  const value = useContext(AudioStateContext);
  if (!value) throw new Error('useAudio must be used inside AudioProvider');
  return value;
}
