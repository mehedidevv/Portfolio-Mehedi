'use client';
import { FiAward, FiBriefcase, FiCheckCircle } from 'react-icons/fi';
import type { IconType } from 'react-icons';
import { education, experience } from '@/data/portfolio';
import { Section, trackSpotlight } from '@/components/ui';

function TimelineCard({ icon: Icon, title, subtitle, duration, points }: {
  icon: IconType; title: string; subtitle: string; duration: string; points: string[];
}) {
  return (
    <article data-reveal className="card mx-auto max-w-4xl p-7 md:p-10" onPointerMove={trackSpotlight}>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className="icon-box"><Icon size={22} /></div>
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold md:text-2xl">{title}</h3>
          <p className="text-primary">{subtitle}</p>
        </div>
        <span className="tag shrink-0">{duration}</span>
      </div>
      <ul className="mt-7 space-y-3">
        {points.map((point) => (
          <li key={point} className="flex gap-3 text-muted"><FiCheckCircle className="mt-1.5 shrink-0 text-primary" />{point}</li>
        ))}
      </ul>
    </article>
  );
}

export function Experience() {
  return (
    <Section id="experience" eyebrow="Experience" title="Where I've Worked">
      <div className="space-y-6">
        {experience.map((job) => <TimelineCard key={job.company} icon={FiBriefcase} title={job.role} subtitle={job.company} duration={job.duration} points={job.points} />)}
      </div>
    </Section>
  );
}

export function Education() {
  return (
    <Section id="education" eyebrow="Education" title="Academic Background">
      <TimelineCard icon={FiAward} title={education.degree} subtitle={education.institute} duration={education.duration} points={education.points} />
    </Section>
  );
}
