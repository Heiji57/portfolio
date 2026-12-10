import { useState } from 'react';
import type { ArchFlow, ArchNode, Architecture } from '@/data/projects';
import { cx } from '@/lib/format';
import { ZoomPan } from './ZoomPan';

/** Natural width of the flow diagram before it is scaled to fit. */
const STAGE = 1236;
const COLS = 'grid-cols-[120px_240px_100px_280px_100px_348px]';

function Node({ node, active, className }: { node: ArchNode; active?: boolean; className?: string }) {
  const kind = node.kind ?? 'service';
  return (
    <div
      className={cx(
        'flex min-h-[68px] flex-col justify-center gap-1 border px-4 py-3',
        kind === 'store' && 'rounded-[10px_10px_16px_16px] border-[#4a5a70] bg-[#141a22]',
        kind === 'external' && 'rounded-[10px] border-dashed border-fg-muted',
        kind === 'service' && cx('rounded-[10px] bg-[#151518]', active ? 'border-accent' : 'border-line-strong'),
        className,
      )}
    >
      <span className="text-small font-bold [overflow-wrap:anywhere]">{node.title}</span>
      {node.note && <span className="text-label leading-[1.45] text-fg-subtle">{node.note}</span>}
    </div>
  );
}

function Arrow({ label, active, dashed, className }: { label?: string; active: boolean; dashed?: boolean; className?: string }) {
  return (
    <div className={cx('flex flex-col justify-center gap-1.5 px-2.5', className)}>
      <span className="text-center font-mono text-micro text-fg-subtle">{label}</span>
      <div className="flex items-center">
        <span
          className={cx('flex-1 border-t-[1.5px]', dashed && 'border-dashed', active ? 'border-accent' : 'border-fg-muted')}
        />
        <span
          className={cx(
            'h-0 w-0 border-y-[5px] border-l-8 border-y-transparent',
            active ? 'border-l-accent' : 'border-l-fg-muted',
          )}
        />
      </div>
    </div>
  );
}

function FlowRow({ flow, selected, dimmed }: { flow: ArchFlow; selected: boolean; dimmed: boolean }) {
  return (
    <div
      className={cx(
        'grid items-stretch rounded-xl py-2 transition-[opacity,background-color] duration-200',
        COLS,
        selected && 'bg-[#16120f]',
        dimmed && 'opacity-20',
      )}
    >
      <span className={cx('self-center pl-2.5 text-ui font-bold', selected && 'text-accent')}>{flow.name}</span>
      <Node node={flow.entry} />
      {flow.logic ? (
        <>
          <Arrow label={flow.edge} active={selected} dashed={flow.realtime} />
          <Node node={flow.logic} active={selected} />
          <Arrow label={flow.edge2} active={selected} dashed={flow.realtime} />
        </>
      ) : (
        <Arrow label={flow.edge} active={selected} dashed={flow.realtime} className="col-span-3" />
      )}
      <div className="flex gap-2 pr-2.5">
        {flow.stores.map((store) => (
          <Node key={store.title} node={store} className="flex-[1_1_0]" />
        ))}
      </div>
    </div>
  );
}

function FlowDiagram({ arch, title }: { arch: Architecture; title: string }) {
  const flows = arch.flows ?? [];
  const [picked, setPicked] = useState<number | null>(null);

  const chips = (
    <div role="group" aria-label="흐름 강조" className="flex flex-wrap gap-1.5">
      {[null, ...flows.map((_, i) => i)].map((i) => {
        const on = picked === i;
        return (
          <button
            key={i ?? 'all'}
            type="button"
            aria-pressed={on}
            onClick={() => setPicked(i)}
            className={cx(
              'min-h-9 rounded-full border px-3.5 text-label transition-colors',
              on ? 'border-fg bg-fg text-bg' : 'border-line-strong text-fg-subtle hover:text-fg',
            )}
          >
            {i === null ? '전체' : flows[i].name}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <ZoomPan
        stageWidth={STAGE}
        toolbar={chips}
        label={`${title} 서비스 아키텍처`}
        className="bg-[#0e0e10] bg-[radial-gradient(#222226_1px,transparent_1px)] bg-size-[22px_22px]"
      >
        <div className="flex flex-col gap-2.5 p-6">
          <div className={cx('grid font-mono text-micro tracking-eyebrow text-fg-muted uppercase', COLS)}>
            <span>Flow</span>
            <span className="border-b border-line-strong pb-2">① Request Entry</span>
            <span />
            <span className="border-b border-line-strong pb-2">② Business Logic</span>
            <span />
            <span className="border-b border-line-strong pb-2">③ Storage · External</span>
          </div>
          {arch.client && (
            <div className="grid grid-cols-[120px_1068px] items-center">
              <span className="font-mono text-micro tracking-eyebrow text-fg-muted">CLIENT</span>
              <div className="flex min-h-14 items-center justify-between rounded-[10px] border border-line-strong bg-[#151518] px-5">
                <span className="text-base font-bold">
                  {arch.client.title}
                  <span className="ml-2 text-label font-normal text-fg-subtle">{arch.client.note}</span>
                </span>
                <span className="font-mono text-caption text-fg-subtle">{arch.client.io}</span>
              </div>
            </div>
          )}
          {flows.map((flow, i) => (
            <FlowRow key={flow.name} flow={flow} selected={picked === i} dimmed={picked !== null && picked !== i} />
          ))}
        </div>
      </ZoomPan>

      <div className="flex flex-wrap gap-6 font-mono text-caption text-fg-subtle">
        <span className="flex items-center gap-2">
          <span className="w-7 border-t-[1.5px] border-fg-muted" />
          요청 · 작업 흐름
        </span>
        <span className="flex items-center gap-2">
          <span className="w-7 border-t-[1.5px] border-dashed border-fg-muted" />
          실시간 이벤트 (SSE)
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-3.5 rounded-[3px] border border-[#4a5a70] bg-[#141a22]" />
          저장소
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-3.5 rounded-[3px] border border-dashed border-fg-muted" />
          외부 서비스
        </span>
      </div>
    </>
  );
}

/** Architecture block inside the intro: a flow diagram, or an image, both zoomable. */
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

      {arch.flows ? (
        <FlowDiagram arch={arch} title={title} />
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
