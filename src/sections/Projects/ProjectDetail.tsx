import { useEffect, useRef, type ReactNode } from 'react';
import { DisplayHeading } from '@/components/DisplayHeading';
import { Emphasis } from '@/components/Emphasis';
import { Eyebrow } from '@/components/Eyebrow';
import { projects, type Issue, type Project } from '@/data/projects';
import { cx, pad2 } from '@/lib/format';
import { ProjectArchitecture } from './ProjectArchitecture';
import { ProjectGallery } from './ProjectGallery';
import { ProjectSwitcher } from './ProjectSwitcher';

interface ProjectDetailProps {
  index: number;
  onOpen: (index: number) => void;
  onClose: () => void;
}

function MetaCell({ label, value, note, children }: { label: string; value: string; note?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 bg-[#0f0f11] px-7 py-6">
      <dt className="font-mono text-caption tracking-[0.06em] text-fg-muted">{label}</dt>
      <dd className="m-0 flex flex-col gap-1">
        <span className="text-title-sm font-bold tracking-[-0.01em]">{value}</span>
        {note && <span className="text-ui text-fg-subtle">{note}</span>}
        {children}
      </dd>
    </div>
  );
}

/** Period · role · team · stack as one panel of cells. */
function MetaPanel({ project: p }: { project: Project }) {
  return (
    <dl className="m-0 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.7fr]">
      <MetaCell label="PERIOD · 기간" value={p.period} note={p.periodNote} />
      <MetaCell label="ROLE · 직책" value={p.role} note={p.roleNote} />
      <MetaCell label="TEAM · 팀" value={p.team} note={p.teamNote}>
        {p.teamParts && (
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {p.teamParts.map((t) => (
              <span
                key={t.label}
                className={cx(
                  'rounded-md px-2 py-0.5 font-mono text-caption',
                  t.mine ? 'bg-accent text-bg' : 'bg-surface-hover text-fg-soft',
                )}
              >
                {t.label} {t.count}
              </span>
            ))}
          </span>
        )}
      </MetaCell>
      <div className="flex flex-col gap-2.5 bg-[#0f0f11] px-7 py-6">
        <dt className="font-mono text-caption tracking-[0.06em] text-fg-muted">STACK · 기술</dt>
        <dd className="m-0 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <span key={s} className="rounded-full border border-line-strong px-2.5 py-1 text-label text-fg-soft">
              {s}
            </span>
          ))}
        </dd>
      </div>
    </dl>
  );
}

function SectionTitle({ no, children }: { no: number; children: ReactNode }) {
  return (
    <h3 className="m-0 border-b border-line pb-5 text-[clamp(26px,3vw,32px)] font-bold tracking-[-0.02em]">
      <span className="mr-4 font-mono text-ui font-normal text-accent">{pad2(no)}</span>
      {children}
    </h3>
  );
}

function Bullets({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {items.map((item) => (
        <li key={item} className={cx('flex gap-3 text-pretty', className)}>
          <span aria-hidden="true" className="text-fg-muted">
            •
          </span>
          <span>
            <Emphasis text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

const PARTS = [
  ['situation', '문제 상황'],
  ['action', '행동'],
  ['reason', '근거'],
  ['result', '결과'],
] as const;

function IssueBlock({ issue, no }: { issue: Issue; no: number }) {
  return (
    <article className="grid items-start gap-x-12 gap-y-6 lg:grid-cols-[minmax(240px,340px)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 lg:sticky lg:top-[120px]">
        <span className="font-display text-[clamp(56px,6vw,72px)] leading-[0.9] text-stroke">{pad2(no)}</span>
        <h4 className="m-0 text-[clamp(24px,2.6vw,30px)] leading-[1.3] font-bold tracking-[-0.02em] text-balance">
          {issue.title}
        </h4>
        {issue.badge && (
          <span className="self-start rounded-full border border-accent px-3.5 py-1.5 font-mono text-label text-accent">
            {issue.badge}
          </span>
        )}
      </div>
      <dl className="m-0 flex flex-col border-t border-fg">
        {PARTS.map(([key, label]) => {
          const items = issue[key];
          if (!items?.length) return null;
          const hot = key === 'result';
          return (
            <div key={key} className="grid gap-x-6 gap-y-2 border-b border-line py-[22px] sm:grid-cols-[120px_minmax(0,1fr)]">
              <dt className={cx('pt-1 font-mono text-label', hot ? 'text-accent' : 'text-fg-muted')}>{label}</dt>
              <dd className="m-0">
                <Bullets items={items} className={cx('text-body leading-[1.75]', hot ? 'text-fg' : 'text-fg-soft')} />
              </dd>
            </div>
          );
        })}
      </dl>
    </article>
  );
}

/** Full-screen case study overlay. Locks page scroll and closes on Escape. */
export function ProjectDetail({ index, onOpen, onClose }: ProjectDetailProps) {
  const ref = useRef<HTMLDivElement>(null);
  const project = projects[index];

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [index]);

  const { intro, architecture, features, issues, retro } = project;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      className="fixed inset-0 z-50 overflow-y-auto bg-bg font-sans text-fg"
    >
      <header className="sticky top-0 z-2 flex items-center justify-between border-b border-line bg-bg px-gutter py-6 font-mono text-label uppercase">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onClose();
          }}
          className="text-fg-muted hover:text-fg"
        >
          ← All projects
        </a>
        <span className="text-fg-muted">
          {pad2(index + 1)} / {pad2(projects.length)}
        </span>
      </header>

      <article className="mx-auto flex max-w-[1312px] flex-col gap-[clamp(64px,8vw,96px)] px-gutter pt-[clamp(40px,6vw,72px)] pb-[120px]">
        <section className="flex flex-col gap-10">
          <div className="flex flex-col gap-6">
            <Eyebrow>
              / {project.category} · {project.year}
            </Eyebrow>
            <DisplayHeading as="h2" size="xl" lines={[project.title]} />
            <p className="m-0 max-w-[880px] text-lead leading-[1.6] font-medium text-pretty text-fg-soft">
              {project.summary}
            </p>
          </div>
          <MetaPanel project={project} />
          {project.gallery.length > 0 && (
            <div className="w-full max-w-[960px]">
              <ProjectGallery key={index} title={project.title} slides={project.gallery} />
            </div>
          )}
        </section>

        <section className="flex flex-col gap-8">
          <SectionTitle no={1}>프로젝트 소개</SectionTitle>
          <aside className="flex flex-col gap-6 rounded-[14px] border border-line bg-[#121214] px-[clamp(20px,3vw,40px)] py-[clamp(24px,3vw,36px)]">
            <span className="flex items-center gap-2.5 font-mono text-caption tracking-eyebrow text-accent">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" />
                <path d="M8 7.2v4M8 4.6v.1" />
              </svg>
              OVERVIEW
            </span>
            <p className="m-0 max-w-[1000px] text-[clamp(17px,1.6vw,19px)] leading-[1.9] text-pretty text-fg-soft">
              <Emphasis text={intro.body} />
            </p>
            {intro.facts && (
              <div className="grid gap-y-5 border-t border-line pt-5 sm:grid-cols-3">
                {intro.facts.map((f) => (
                  <div key={f.label} className="flex flex-col gap-1 pr-6">
                    <span className="text-[22px] font-bold tracking-[-0.01em]">{f.value}</span>
                    <span className="text-ui text-fg-subtle">{f.label}</span>
                  </div>
                ))}
              </div>
            )}
          </aside>
          {architecture && <ProjectArchitecture arch={architecture} title={project.title} />}
        </section>

        <section className="flex flex-col gap-8">
          <SectionTitle no={2}>주요 기능</SectionTitle>
          <dl className="m-0 flex max-w-[960px] flex-col border-t-2 border-fg">
            {features.map((g) => (
              <div key={g.group} className="grid gap-x-8 gap-y-1 border-b border-line px-2 py-[22px] sm:grid-cols-[220px_minmax(0,1fr)]">
                <dt className="text-body leading-[1.9] font-bold">{g.group}</dt>
                <dd className="m-0 flex flex-col">
                  {g.items.map((item) => (
                    <span key={item} className="text-base leading-[1.9] text-fg-soft">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-8">
          <SectionTitle no={3}>이슈</SectionTitle>
          <div className="flex flex-col gap-[clamp(56px,6vw,72px)]">
            {issues.map((issue, i) => (
              <IssueBlock key={issue.title} issue={issue} no={i + 1} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <SectionTitle no={4}>회고</SectionTitle>
          <div className="max-w-[900px]">
            <Bullets items={retro} className="text-body-lg leading-[1.85] text-fg-soft" />
          </div>
        </section>
      </article>

      <ProjectSwitcher current={index} onOpen={onOpen} />
    </div>
  );
}
