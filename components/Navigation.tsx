"use client"

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BarChart3, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Overview',          href: '/' },
  { name: 'Overall Analysis',  href: '/overall-analysis' },
  { name: 'City Deep-Dive',    href: '/city-deep-dive' },
  { name: 'Drop-off Analysis', href: '/drop-off-analysis' },
  { name: 'Recommendations',   href: '/recommendations' },
  { name: '🏆 Winners',        href: '/winners' },
  { name: 'Methodology',       href: '/methodology' },
];

export function Navigation() {
  const pathname = usePathname();
  const router   = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  // Pre-download JS chunks for every route the moment the nav renders.
  // This makes all subsequent navigations near-instant.
  useEffect(() => {
    navItems.forEach(item => router.prefetch(item.href));
  }, [router]);

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white p-2 rounded-xl shadow-md shadow-indigo-200">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-base font-bold tracking-tight leading-none">RKM 2026</h1>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide uppercase mt-0.5">Analytics Dashboard</p>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 text-[13px] font-medium">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'px-3 py-2 rounded-lg transition-all',
                pathname === item.href
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Mobile menu toggle */}
        <button className="md:hidden p-2 rounded-lg hover:bg-slate-50" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white">
          <nav className="flex flex-col p-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                  pathname === item.href
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

