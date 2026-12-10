import { useCallback, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { cx } from '@/lib/format';

const MIN = 0.6;
const MAX = 3;
const STEP = 0.25;

interface ZoomPanProps {
  /** Natural width of the content in px; it is scaled to fit the viewport width. */
  stageWidth: number;
  /** Shown left of the zoom buttons, e.g. flow filter chips. */
  toolbar?: ReactNode;
  /** Classes for the viewport box (background, border). */
  className?: string;
  label: string;
  children: ReactNode;
}

/**
 * Fits wide content to the available width (height follows the content's ratio),
 * then lets the viewer zoom with buttons or double-click and pan by dragging.
 * On touch, dragging only pans once zoomed in, so the page still scrolls.
 */
export function ZoomPan({ stageWidth, toolbar, className, label, children }: ZoomPanProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; sx: number; sy: number; x: number; y: number } | null>(null);
  const [fit, setFit] = useState({ base: 1, height: 0 });
  const [view, setView] = useState({ z: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      if (!viewport.current || !stage.current) return;
      const base = viewport.current.clientWidth / stageWidth;
      setFit({ base, height: stage.current.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewport.current) ro.observe(viewport.current);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, [stageWidth]);

  const viewH = Math.round(fit.height * fit.base);

  const zoomTo = useCallback(
    (next: number) =>
      setView(({ z, x, y }) => {
        const nz = Math.min(MAX, Math.max(MIN, Math.round(next * 100) / 100));
        const cx = (viewport.current?.clientWidth ?? 0) / 2;
        const cy = viewH / 2;
        return { z: nz, x: cx - ((cx - x) * nz) / z, y: cy - ((cy - y) * nz) / z };
      }),
    [viewH],
  );

  const canDrag = (e: PointerEvent) => e.pointerType === 'mouse' || view.z > 1;

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!canDrag(e) || e.button !== 0) return;
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: view.x, y: view.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    setView((v) => ({ ...v, x: d.x + e.clientX - d.sx, y: d.y + e.clientY - d.sy }));
  };
  const onUp = () => {
    drag.current = null;
    setDragging(false);
  };

  const button = 'grid h-9 min-w-9 place-items-center rounded-md border border-line-strong px-3 text-fg hover:border-fg-muted';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">{toolbar}</div>
        <div className="flex items-center gap-1 text-ui">
          <button type="button" aria-label="축소" className={button} onClick={() => zoomTo(view.z - STEP)}>
            −
          </button>
          <span className="min-w-14 text-center font-mono text-caption text-fg-subtle" aria-live="polite">
            {Math.round(view.z * 100)}%
          </span>
          <button type="button" aria-label="확대" className={button} onClick={() => zoomTo(view.z + STEP)}>
            +
          </button>
          <button type="button" className={cx(button, 'ml-1')} onClick={() => setView({ z: 1, x: 0, y: 0 })}>
            화면 맞춤
          </button>
        </div>
      </div>

      <div
        ref={viewport}
        role="group"
        aria-label={label}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDoubleClick={() => zoomTo(view.z * 1.5)}
        className={cx(
          'relative overflow-hidden rounded-xl border border-line select-none',
          dragging ? 'cursor-grabbing' : 'cursor-grab',
          view.z > 1 ? 'touch-none' : 'touch-pan-y',
          className,
        )}
        style={{ height: viewH || undefined }}
      >
        <div
          ref={stage}
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: stageWidth, transform: `translate(${view.x}px, ${view.y}px) scale(${fit.base * view.z})` }}
        >
          {children}
        </div>
        <span className="pointer-events-none absolute right-3 bottom-2.5 rounded bg-bg/80 px-2 py-1 font-mono text-micro text-fg-subtle max-sm:hidden">
          드래그 이동 · 더블클릭 확대
        </span>
      </div>
    </div>
  );
}
