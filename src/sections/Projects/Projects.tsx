import { useRef } from 'react';
import { Section } from '@/components/Section';
import { projects } from '@/data/projects';
import { useScrollFocus } from '@/hooks/useScrollFocus';
import { ProjectCard } from './ProjectCard';

export function Projects({ onOpen }: { onOpen: (index: number) => void }) {
  const ref = useRef<HTMLElement>(null);
  const focus = useScrollFocus(ref);

  return (
    <Section
      id="projects"
      ref={ref}
      className="flex flex-col"
    >
      {projects.map((project, i) => (
        <div key={project.title} className="flex min-h-screen snap-start flex-col justify-center py-[clamp(48px,6vw,80px)]">
          <ProjectCard project={project} index={i} focus={focus[i] ?? 1} onOpen={() => onOpen(i)} />
        </div>
      ))}
    </Section>
  );
}
