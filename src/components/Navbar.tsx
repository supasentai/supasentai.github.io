import { useState } from 'react';
import { List, X, ArrowUpRight } from '@phosphor-icons/react';
import { PROFILE } from '../data/portfolioData';

const NAV_LINKS = [
  { label: '3D City', href: '#city' },
  { label: 'Projects', href: '#projects' },
  { label: 'Stack', href: '#stack' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#1C2536]/80 bg-[#070B12]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <a
          href="#top"
          className="text-sm font-semibold tracking-tight text-[#E6EDF3] hover:text-[#38BDF8] transition-colors whitespace-nowrap"
        >
          {PROFILE.name}
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-[#94A3B8] hover:text-[#E6EDF3] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#38BDF8] text-[#070B12] text-sm font-semibold hover:bg-[#7DD3FC] active:scale-[0.98] transition whitespace-nowrap"
          >
            <span>Contact</span>
            <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden inline-flex items-center justify-center p-2 rounded-lg border border-[#1C2536] text-[#E6EDF3] hover:bg-[#0E1420]"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <List size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-b border-[#1C2536] bg-[#0B111C] px-4 py-4 space-y-2">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm text-[#CBD5E1] hover:text-[#E6EDF3]"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex items-center justify-center gap-1.5 w-full px-4 py-2.5 rounded-lg bg-[#38BDF8] text-[#070B12] text-sm font-semibold"
          >
            <span>Contact</span>
            <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
          </a>
        </div>
      )}
    </header>
  );
}
