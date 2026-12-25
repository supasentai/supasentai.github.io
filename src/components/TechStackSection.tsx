import { useState } from 'react';
import { motion } from 'motion/react';
import {
  STACK_CATEGORIES,
  STACK_ITEMS,
  type StackCategoryFilter,
} from '../data/portfolioData';

export function TechStackSection() {
  const [active, setActive] = useState<StackCategoryFilter>('All');

  const visibleItems =
    active === 'All'
      ? STACK_ITEMS
      : STACK_ITEMS.filter((item) => item.category === active);

  return (
    <section id="stack" className="py-20 sm:py-24 border-t border-[#1C2536] bg-[#0A0F1A]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#E6EDF3]">
            Core Engineering Stack
          </h2>
          <p className="text-base text-[#94A3B8] leading-relaxed">
            Tools and frameworks used across my backend services, relational data models, CI/CD pipelines, and full-stack interfaces.
          </p>
        </div>

        {/* Interactive Category Tabs */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter technologies by domain"
        >
          {STACK_CATEGORIES.map((category) => {
            const isSelected = active === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActive(category)}
                className={`relative px-3.5 py-2 rounded-lg text-xs font-medium transition whitespace-nowrap active:scale-[0.98] ${
                  isSelected
                    ? 'text-[#070B12] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#E6EDF3] bg-[#0E1420] border border-[#1C2536]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="stack-active-pill"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-lg bg-[#38BDF8] -z-0"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Clean Filtered Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {visibleItems.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-[#1C2536] bg-[#0C121E] px-4 py-3.5 flex flex-col justify-between gap-1 hover:border-[#38BDF8]/40 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#E6EDF3]">{item.name}</span>
                <span className="text-[11px] font-mono text-[#38BDF8] shrink-0">
                  {item.category.split(' ')[0]}
                </span>
              </div>
              <span className="text-xs text-[#8B949E]">{item.role}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
