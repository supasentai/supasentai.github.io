import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  EnvelopeSimple,
  GithubLogo,
  LinkedinLogo,
} from '@phosphor-icons/react';
import { PROFILE } from '../data/portfolioData';

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <footer id="contact" className="border-t border-[#1C2536] bg-[#070B12]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="max-w-2xl space-y-6">
          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#E6EDF3]">
              Let&apos;s build reliable software.
            </h2>
            <p className="text-base text-[#94A3B8] leading-relaxed">
              Open to Backend and Full-Stack engineering roles working with .NET, NestJS, PostgreSQL, Docker, and applied AI systems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38BDF8] text-[#070B12] text-sm font-semibold hover:bg-[#7DD3FC] active:scale-[0.98] transition whitespace-nowrap"
            >
              <EnvelopeSimple size={17} weight="bold" aria-hidden="true" />
              <span>Email Liam</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#1C2536] bg-[#0E1420] text-sm font-mono text-[#E6EDF3] hover:border-[#38BDF8]/50 active:scale-[0.98] transition whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check size={16} className="text-[#4ADE80]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={16} className="text-[#94A3B8]" aria-hidden="true" />
                  <span>{PROFILE.email}</span>
                </>
              )}
            </button>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#1C2536] bg-[#0E1420] text-sm font-medium text-[#E6EDF3] hover:border-[#38BDF8]/50 active:scale-[0.98] transition whitespace-nowrap"
            >
              <LinkedinLogo size={17} aria-hidden="true" />
              <span>LinkedIn</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#1C2536] bg-[#0E1420] text-sm font-medium text-[#E6EDF3] hover:border-[#38BDF8]/50 active:scale-[0.98] transition whitespace-nowrap"
            >
              <GithubLogo size={17} aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#1C2536] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8B949E]">
          <span>
            {PROFILE.name} · {PROFILE.degree}
          </span>
          <span className="font-mono">github.com/{PROFILE.handle}</span>
        </div>
      </div>
    </footer>
  );
}
