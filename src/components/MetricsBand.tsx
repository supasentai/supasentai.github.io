import { Flame, GitCommit, GitPullRequest, FolderSimple } from '@phosphor-icons/react';
import type { ContributionSummary } from '../types/portfolio';

interface MetricsBandProps {
  summary: ContributionSummary | null;
}

export function MetricsBand({ summary }: MetricsBandProps) {
  const items = [
    {
      label: 'Yearly Contributions',
      value: summary ? summary.totalContributions.toLocaleString() : '---',
      detail: summary ? `${summary.activeDays} active days` : 'Loading telemetry',
      icon: GitCommit,
      accent: 'text-[#38BDF8]',
    },
    {
      label: 'Active Streak',
      value: summary ? `${summary.streak.current} days` : '---',
      detail: summary
        ? `${summary.streak.currentStart.slice(5)} to ${summary.streak.currentEnd.slice(5)}`
        : 'Continuous momentum',
      icon: Flame,
      accent: 'text-[#FF4500]',
    },
    {
      label: 'Owned Repositories',
      value: summary ? String(summary.repositories) : '---',
      detail: 'Backend, Full-Stack & AI',
      icon: FolderSimple,
      accent: 'text-[#38BDF8]',
    },
    {
      label: 'Pull Requests',
      value: summary ? String(summary.pullRequests) : '---',
      detail: summary ? `Peak day: ${summary.peakDay.count} on ${summary.peakDay.date}` : 'Synced daily',
      icon: GitPullRequest,
      accent: 'text-[#38BDF8]',
    },
  ];

  return (
    <section aria-label="GitHub engineering telemetry" className="border-y border-[#1C2536] bg-[#0A0F1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#1C2536]">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="py-7 px-2 sm:px-5 lg:px-6 first:pl-0">
                <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
                  <Icon size={15} className={item.accent} aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
                <div className="mt-2 text-2xl sm:text-3xl font-bold font-mono tracking-tight tabular-nums text-[#E6EDF3]">
                  {item.value}
                </div>
                <div className="mt-1 text-xs text-[#8B949E]">{item.detail}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
