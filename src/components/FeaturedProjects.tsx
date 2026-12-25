import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CaretRight, CheckCircle, Code, Globe } from '@phosphor-icons/react';
import { PROJECTS } from '../data/portfolioData';
import type { ProjectItem } from '../types/portfolio';

function ProjectCard({ project, index }: { project: ProjectItem; index: number }) {
  const reduce = useReducedMotion();

  const spanClasses =
    project.span === 'wide'
      ? 'lg:col-span-7'
      : project.span === 'narrow'
        ? 'lg:col-span-5'
        : 'lg:col-span-6';

  const surfaceClasses =
    project.surface === 'radial'
      ? 'bg-night-radial'
      : project.surface === 'dots'
        ? 'bg-[#0C121E] bg-blueprint-dots'
        : 'bg-[#0C121E]';

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className={`${spanClasses} ${surfaceClasses} rounded-xl border border-[#1C2536] hover:border-[#38BDF8]/45 transition-colors overflow-hidden flex flex-col justify-between`}
    >
      {project.image && (
        <div className="w-full aspect-[16/9] bg-[#070B12] border-b border-[#1C2536] overflow-hidden">
          <img
            src={project.image}
            alt={`${project.title} architectural visual`}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-[#E6EDF3]">
                {project.title}
              </h3>
              <p className="text-xs font-mono text-[#38BDF8] mt-0.5">{project.subtitle}</p>
            </div>

            {project.ciPassing && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16A34A]/15 text-[#4ADE80] border border-[#16A34A]/35 text-xs font-mono shrink-0">
                <CheckCircle size={13} weight="fill" aria-hidden="true" />
                CI passing
              </span>
            )}
          </div>

          <p className="text-sm text-[#94A3B8] leading-relaxed max-w-[65ch]">
            {project.description}
          </p>

          {project.highlights && project.highlights.length > 0 && (
            <div className="pt-2 space-y-2 border-t border-[#1C2536]/80">
              <div className="text-xs font-mono text-[#64748B]">Architecture Scope</div>
              <ul className="space-y-2">
                {project.highlights.map((item) => (
                  <li key={item} className="text-xs text-[#CBD5E1] leading-relaxed flex items-start gap-2">
                    <CaretRight size={13} weight="bold" className="mt-0.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg bg-[#070B12]/90 border border-[#1C2536] text-xs font-mono text-[#CBD5E1]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6EDF3] hover:text-[#38BDF8] transition-colors whitespace-nowrap"
            >
              <Code size={15} aria-hidden="true" />
              <span>Source Code</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>

            {project.secondaryRepoUrl && (
              <a
                href={project.secondaryRepoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#E6EDF3] transition-colors whitespace-nowrap"
              >
                <span>{project.secondaryRepoLabel || 'Frontend'}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            )}

            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-xs font-semibold text-[#7DD3FC] hover:bg-[#38BDF8]/25 active:scale-[0.98] transition whitespace-nowrap"
              >
                <Globe size={14} aria-hidden="true" />
                <span>Live Demo</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function FeaturedProjects() {
  return (
    <section id="projects" className="py-20 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#E6EDF3]">
            Selected Engineering Work
          </h2>
          <p className="text-base text-[#94A3B8] leading-relaxed">
            Production-minded backend APIs, containerized PostgreSQL services, AI retrieval pipelines, and browser-local systems utilities.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {PROJECTS.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
