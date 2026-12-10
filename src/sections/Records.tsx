import { useState } from 'react';
import { DisplayHeading } from '@/components/DisplayHeading';
import { Eyebrow } from '@/components/Eyebrow';
import { Section } from '@/components/Section';
import { records } from '@/data/profile';
import { projects } from '@/data/projects';
import { cx, pad2 } from '@/lib/format';

type Filter = 'all' | 'award' | 'cert';

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'award', label: 'Awards' },
  { id: 'cert', label: 'Certs' },
];

/** Rows shown before the "show all" toggle. */
const LIMIT = 6;

export function Records({ onOpen }: { onOpen: (index: number) => void }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [showAll, setShowAll] = useState(false);

  const all = records.items;
  const filtered = filter === 'all' ? all : all.filter((r) => r.type === filter);
  const visible = showAll ? filtered : filtered.slice(0, LIMIT);
  const count = (id: Filter) => (id === 'all' ? all.length : all.filter((r) => r.type === id).length);

  return (
    <Section
      id="records"
      className="grid min-h-screen snap-start content-center items-start gap-x-16 gap-y-12 py-[clamp(64px,9vw,120px)] min-[952px]:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]"
    >
      <div className="flex flex-col gap-5 min-[952px]:sticky min-[952px]:top-12 min-[952px]:order-last min-[952px]:items-end min-[952px]:text-right">
        <Eyebrow>/ 05 Records</Eyebrow>
        <DisplayHeading size="md" lines={['Awards', '& Certs']} />
        <p className="m-0 max-w-80 text-body leading-[1.65] text-pretty text-fg-subtle">{records.description}</p>
      </div>

      <div className="flex min-w-0 flex-col gap-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="분류 필터">
            {filters.map(({ id, label }) => {
              const on = filter === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setFilter(id);
                    setShowAll(false);
                  }}
                  className={cx(
                    'min-h-11 cursor-pointer rounded-full border px-4 font-mono text-caption uppercase transition-colors',
                    on ? 'border-fg bg-fg text-bg' : 'border-line-strong bg-transparent text-fg-subtle hover:text-fg',
                  )}
                >
                  {label} ({pad2(count(id))})
                </button>
              );
            })}
          </div>
          <span className="font-mono text-caption text-fg-muted uppercase">({pad2(all.length)}) Records</span>
        </div>

        <ol className="relative m-0 flex list-none flex-col gap-12 p-0">
          {/* timeline rail, aligned with the dot column */}
          <span aria-hidden className="absolute top-2 bottom-2 left-[calc(96px+5px)] w-px bg-line-strong max-sm:left-[5px]" />
          {visible.map((r) => {
            const award = r.type === 'award';
            return (
              <li key={`${r.type}-${r.date}-${r.title}`} className="relative flex items-start gap-6 max-sm:gap-5">
                <span className="mt-0.5 w-[72px] shrink-0 font-mono text-caption text-fg-muted max-sm:hidden">{r.date}</span>
                <span
                  aria-hidden
                  className={cx(
                    'relative z-1 mt-0.5 size-[11px] shrink-0 rounded-full border-2',
                    award ? 'border-accent bg-accent' : 'border-fg-muted bg-bg',
                  )}
                />
                <div className="flex min-w-0 flex-col gap-2">
                  <span className={cx('font-mono text-micro uppercase', award ? 'text-accent' : 'text-fg-muted')}>
                    {award ? 'Award' : 'Cert'}
                    <span className="text-fg-muted sm:hidden"> · {r.date}</span>
                  </span>
                  <span className="text-stack-item leading-tight font-semibold tracking-[-0.01em]">
                    {r.title}
                    {'rank' in r && r.rank && (
                      <>
                        <span className="text-fg-dim"> · </span>
                        <span className="text-accent">{r.rank}</span>
                      </>
                    )}
                  </span>
                  <span className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-small text-fg-subtle">
                    {r.issuer}
                    {'project' in r && r.project !== undefined && projects[r.project] && (
                      <button
                        type="button"
                        onClick={() => onOpen(r.project!)}
                        className="cursor-pointer border-0 bg-transparent p-0 font-mono text-caption text-fg uppercase hover:text-white"
                      >
                        {projects[r.project].title} ↗
                      </button>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        {filtered.length > LIMIT && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="min-h-11 cursor-pointer self-start border-0 bg-transparent p-0 font-mono text-label text-fg uppercase hover:text-white"
          >
            {showAll ? '접기 ↑' : `전체 보기 (${filtered.length}) ↓`}
          </button>
        )}
      </div>

    </Section>
  );
}
