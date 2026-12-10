import { useState } from 'react';
import type { ArchNode, Architecture } from '@/data/projects';
import { cx } from '@/lib/format';
import { ZoomPan } from './ZoomPan';

/** Natural width of the layered diagram before it is scaled to fit. */
const STAGE = 1100;

function Node({ node, picked }: { node: ArchNode; picked: string | null }) {
  const kind = node.kind ?? 'service';
  const inFlow = picked === null || node.flows.includes(picked);
  const selected = picked !== null && inFlow;
  return (
    <div
      className={cx(
        'flex min-h-[76px] min-w-0 flex-[1_1_0] flex-col justify-center gap-1 rounded-[10px] border-[1.5px] px-3.5 py-3 transition-opacity duration-200',
        kind === 'external' && 'border-dashed',
        kind === 'store' ? 'bg-[#141a22]' : kind === 'external' ? 'bg-transparent' : 'bg-[#18181b]',
        selected
          ? 'border-accent'
          : kind === 'store'
            ? 'border-[#4a5a70]'
            : kind === 'external'
              ? 'border-fg-muted'
              : 'border-line-strong',
        !inFlow && 'opacity-25',
      )}
    >
      <span className="text-small font-bold [overflow-wrap:anywhere]">{node.title}</span>
      {node.note && <span className="text-caption leading-[1.45] text-fg-subtle">{node.note}</span>}
    </div>
  );
}

function LayeredDiagram({ arch, title }: { arch: Architecture; title: string }) {
  const layers = arch.layers ?? [];
  const flows = arch.flows ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const flow = flows.find((f) => f.id === picked);
  const info = flow ?? arch.overview;

  const chips = (
    <div role="group" aria-label="흐름 선택" className="flex flex-wrap gap-1.5">
      {[null, ...flows].map((f) => {
        const id = f?.id ?? null;
        const on = picked === id;
        return (
          <button
            key={id ?? 'all'}
            type="button"
            aria-pressed={on}
            onClick={() => setPicked(id)}
            className={cx(
              'min-h-9 rounded-lg border px-3.5 text-label transition-colors',
              on ? 'border-accent bg-accent text-bg' : 'border-line-strong text-fg-subtle hover:text-fg',
            )}
          >
            {f?.name ?? '전체'}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <ZoomPan stageWidth={STAGE} toolbar={chips} label={`${title} 서비스 아키텍처`} className="bg-bg">
        <div className="flex flex-col p-6">
          {layers.map((layer, i) => (
            <div key={layer.code} className="flex flex-col">
              <div
                className={cx(
                  'grid grid-cols-[150px_minmax(0,1fr)] items-center gap-4 rounded-xl border border-line p-4',
                  i % 2 ? 'bg-[#0f0f11]' : 'bg-[#121214]',
                )}
              >
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-micro tracking-eyebrow text-fg-muted">{layer.code}</span>
                  <span className="text-small font-bold">{layer.name}</span>
                </div>
                <div className="flex gap-2.5">
                  {layer.nodes.map((node) => (
                    <Node key={node.title} node={node} picked={picked} />
                  ))}
                </div>
              </div>
              {layer.link && (
                <div className="flex h-10 items-center justify-center gap-2.5 font-mono text-micro text-fg-subtle">
                  <span className={cx('h-[26px] w-[1.5px]', picked ? 'bg-accent' : 'bg-line-strong')} />
                  <span>{layer.link}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </ZoomPan>

      {info && (
        <div
          aria-live="polite"
          className="grid items-start gap-x-5 gap-y-2 rounded-xl border border-line bg-surface px-5 py-[18px] sm:grid-cols-[120px_minmax(0,1fr)]"
        >
          <span className="font-mono text-caption text-accent">{flow ? `PATH · ${flow.name}` : 'OVERVIEW'}</span>
          <div className="flex flex-col gap-1.5">
            <span className="text-small leading-[1.6] font-semibold">{info.path}</span>
            <span className="text-ui leading-[1.6] text-fg-subtle">{info.desc}</span>
          </div>
        </div>
      )}
    </>
  );
}

/** Architecture block inside the intro: a layered diagram, or an image, both zoomable. */
export function ProjectArchitecture({ arch, title }: { arch: Architecture; title: string }) {
  return (
    <div className="mt-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h4 className="m-0 text-title font-bold tracking-[-0.01em]">서비스 아키텍처</h4>
          <p className="m-0 text-small leading-[1.7] text-pretty text-fg-subtle">{arch.description}</p>
        </div>
        <span className="font-mono text-caption text-fg-muted max-sm:hidden">드래그 이동 · +/− 확대 · 화면 맞춤</span>
      </div>

      {arch.layers ? (
        <LayeredDiagram arch={arch} title={title} />
      ) : (
        arch.image && (
          <ZoomPan stageWidth={1200} label={arch.image.caption} className="bg-white">
            <img src={arch.image.src} alt={arch.image.caption} draggable={false} className="block h-auto w-full p-4" />
          </ZoomPan>
        )
      )}
    </div>
  );
}
