import { useEffect, useRef, type CSSProperties } from 'react';
import posterLg from './poster-lg.webp';
import posterSm from './poster-sm.webp';

const OVERLAY = [
  'linear-gradient(to right,rgba(11,11,12,.62) 0%,rgba(11,11,12,.55) 12%,rgba(11,11,12,.44) 22%,rgba(11,11,12,.3) 32%,rgba(11,11,12,.17) 42%,rgba(11,11,12,.07) 52%,rgba(11,11,12,0) 62%)',
  'radial-gradient(ellipse 70% 80% at 64% 45%,rgba(27,32,41,0) 45%,rgba(27,32,41,.85) 100%)',
  'linear-gradient(to bottom,rgba(11,11,12,0) 45%,rgba(11,11,12,.04) 55%,rgba(11,11,12,.12) 63%,rgba(11,11,12,.26) 71%,rgba(11,11,12,.45) 79%,rgba(11,11,12,.66) 87%,rgba(11,11,12,.85) 94%,#0b0b0c 100%)',
].join(',');

// First frame of the scene, captured at 1920×1000 (desktop) and 480×1000 (phone, where the scene is centred).
// The camera keeps a fixed vertical field of view, so fitting the poster to the height lines it up with the canvas.
const posters = { '--poster-lg': `url(${posterLg})`, '--poster-sm': `url(${posterSm})` } as CSSProperties;

/** WebGL scene (over a still poster of its first frame) plus the gradient that fades it into the page. */
export function HeroBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // three.js is ~600KB; load it after first paint.
    import('./heroScene').then(({ mountHeroScene }) => {
      if (!cancelled && ref.current) dispose = mountHeroScene(ref.current);
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <>
      <div
        ref={ref}
        className="absolute inset-0 z-0 bg-bg-hero bg-(image:--poster-sm) bg-size-[auto_100%] bg-center bg-no-repeat min-[800px]:bg-(image:--poster-lg)"
        style={posters}
      />
      <div className="pointer-events-none absolute inset-0 z-0" style={{ background: OVERLAY }} />
    </>
  );
}
