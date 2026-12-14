import { useEffect, useRef, type ReactNode } from 'react';
import { Emphasis } from '@/components/Emphasis';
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

const ICON = { width: 18, height: 18, viewBox: '0 0 18 18', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 } as const;

/** Logo, title, period, summary, role · team, and stack chips in one card. */
function HeaderCard({ project: p }: { project: Project }) {
  const teamDetail = p.teamParts?.map((t) => `${t.label} ${t.count}`).join(' · ') ?? p.teamNote;
  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-line bg-[#121214] px-[clamp(20px,3vw,36px)] py-[clamp(24px,3vw,32px)]">
      <div className="flex items-center gap-[clamp(16px,2.4vw,28px)] max-sm:flex-col max-sm:items-start">
        {p.logo ? (
          <img
            src={p.logo}
            alt={`${p.title} 로고`}
            width={96}
            height={96}
            className="size-[clamp(72px,8vw,96px)] flex-none rounded-[22px] border border-line-strong object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-[clamp(72px,8vw,96px)] flex-none place-items-center rounded-[22px] border border-line-strong bg-surface-hover font-display text-[40px] text-fg-subtle"
          >
            {p.title.slice(0, 1)}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="m-0 text-[clamp(36px,4vw,48px)] leading-[1.15] font-bold tracking-[-0.03em]">{p.title}</h2>
            <span className="text-title-sm font-semibold text-fg-muted">{p.period}</span>
          </div>
          <p className="m-0 text-body leading-[1.6] text-pretty text-fg-soft">{p.summary}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-9 gap-y-3 text-base">
        <span className="inline-flex items-center gap-2.5 text-accent">
          <svg {...ICON} aria-hidden="true">
            <circle cx="9" cy="6" r="3" />
            <path d="M3 15.5c.8-3 3-4.5 6-4.5s5.2 1.5 6 4.5" />
          </svg>
          <span className="font-bold text-fg">{p.role}</span>
        </span>
        <span className="inline-flex flex-wrap items-center gap-2.5 text-accent">
          <svg {...ICON} aria-hidden="true">
            <circle cx="6.5" cy="6" r="2.5" />
            <circle cx="12.5" cy="7" r="2" />
            <path d="M1.5 15c.6-2.6 2.3-4 5-4s4.4 1.4 5 4" />
            <path d="M12 11.2c2.2 0 3.7 1 4.5 3.3" />
          </svg>
          <span className="font-bold text-fg">{p.team}</span>
          {teamDetail && <span className="text-ui text-fg-subtle">{teamDetail}</span>}
          {p.github && (
            <a
              href={p.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.title} GitHub`}
              title="GitHub"
              className="inline-flex size-7 items-center justify-center rounded-md text-fg-subtle transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
            </a>
          )}
        </span>
      </div>

      <div className="h-px bg-line" />

      <ul aria-label="기술 스택" className="m-0 flex list-none flex-wrap gap-2.5 p-0">
        {p.stack.map((s) => (
          <li key={s} className="rounded-lg border border-[#2c2c31] bg-surface-hover px-3.5 py-1.5 text-ui text-fg-soft">
            {s}
          </li>
        ))}
      </ul>
    </section>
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
      <div className="flex flex-col gap-4">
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
              <dt className={cx('pt-1 font-mono text-ui', hot ? 'text-accent' : 'text-fg-muted')}>{label}</dt>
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

      <article className="mx-auto box-content flex max-w-[1080px] flex-col gap-[clamp(64px,8vw,96px)] px-gutter pt-[clamp(40px,6vw,72px)] pb-[120px]">
        <HeaderCard project={project} />

        <section className="flex flex-col gap-8">
          <SectionTitle no={1}>프로젝트 소개</SectionTitle>
          <p className="m-0 text-[clamp(17px,1.6vw,19px)] leading-[1.9] text-pretty text-fg-soft">
            <Emphasis text={intro} />
          </p>
          {project.gallery.length > 0 && <ProjectGallery key={index} title={project.title} slides={project.gallery} />}
        </section>

        <section className="flex flex-col gap-8">
          <SectionTitle no={2}>주요 기능</SectionTitle>
          <dl className="m-0 flex flex-col border-t-2 border-fg">
            {features.map((g) => (
              <div key={g.group} className="grid gap-x-8 gap-y-1 border-b border-line px-2 py-[22px] sm:grid-cols-[220px_minmax(0,1fr)]">
                <dt className="text-body leading-[1.9] font-bold">{g.group}</dt>
                <dd className="m-0 flex flex-col">
                  {g.items.map((item) => (
                    <span key={item} className="text-body leading-[1.9] text-fg-soft">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {architecture && (
          <section className="flex flex-col gap-8">
            <SectionTitle no={3}>서비스 아키텍처</SectionTitle>
            <ProjectArchitecture arch={architecture} title={project.title} />
          </section>
        )}

        <section className="flex flex-col gap-8">
          <SectionTitle no={architecture ? 4 : 3}>이슈</SectionTitle>
          <div className="flex flex-col gap-[clamp(56px,6vw,72px)]">
            {issues.map((issue, i) => (
              <IssueBlock key={issue.title} issue={issue} no={i + 1} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <SectionTitle no={architecture ? 5 : 4}>회고</SectionTitle>
          <p className="m-0 text-body-lg leading-[1.85] text-pretty text-fg-soft">
            <Emphasis text={retro} />
          </p>
        </section>
      </article>

      <ProjectSwitcher current={index} onOpen={onOpen} />
    </div>
  );
}
