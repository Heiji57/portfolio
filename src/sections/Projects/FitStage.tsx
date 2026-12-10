import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '@/lib/format';

interface FitStageProps {
  /** Natural width of the content in px; it is scaled to fit the available width. */
  stageWidth: number;
  /** Shown above the stage, e.g. flow filter chips. */
  toolbar?: ReactNode;
  /** Classes for the viewport box (background, border). */
  className?: string;
  label: string;
  children: ReactNode;
}

/** Scales wide fixed-width content down (or up) to the available width; height follows its ratio. */
export function FitStage({ stageWidth, toolbar, className, label, children }: FitStageProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      if (!viewport.current || !stage.current) return;
      setFit({ scale: viewport.current.clientWidth / stageWidth, height: stage.current.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewport.current) ro.observe(viewport.current);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, [stageWidth]);

  const viewH = Math.round(fit.height * fit.scale);

  return (
    <div className="flex flex-col gap-3">
      {toolbar && <div className="min-w-0">{toolbar}</div>}
      <div
        ref={viewport}
        role="group"
        aria-label={label}
        className={cx('relative overflow-hidden rounded-xl border border-line', className)}
        style={{ height: viewH || undefined }}
      >
        <div
          ref={stage}
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: stageWidth, transform: `scale(${fit.scale})` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
