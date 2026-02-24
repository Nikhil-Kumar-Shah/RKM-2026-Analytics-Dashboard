import type {Metadata} from 'next';
import './globals.css';
import { Navigation } from '@/components/Navigation';
import { DataProvider } from '@/lib/data-context';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export const metadata: Metadata = {
  title: 'RKM 2026 Analytics Dashboard',
  description: 'Enterprise-grade registration & attendance analytics for RKM 2026',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <head>
        {/* Force browser to never cache this page — prevents stale chunk 404s after server restart */}
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
      </head>
      <body className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans" suppressHydrationWarning>
        <DataProvider>
          <Navigation />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </main>

          {/* ── Footer ─────────────────────────────────────────────────────── */}
          <footer className="border-t border-slate-200 bg-white mt-4">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">

                {/* Left — Event info */}
                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-slate-800 tracking-tight">
                    Sportify Rashtriya Khel Mahotsav 2026
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    A Pan-India Sports Series by<br />
                    Sportify Society, IIT Madras BS
                  </p>
                </div>

                {/* Center — Tagline + website */}
                <div className="space-y-2 flex flex-col items-center md:items-center justify-center text-center">
                  <p className="text-xs font-semibold text-slate-600 italic tracking-wide">
                    &ldquo;One Nation. One Spirit. One Game.&rdquo;
                  </p>
                  <a
                    href="https://sportify.iitmbs.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline transition-colors font-medium"
                  >
                    sportify.iitmbs.org
                  </a>
                </div>

                {/* Right — Report credit */}
                <div className="space-y-1 text-center md:text-right">
                  <p className="text-xs text-slate-500">Report &amp; Dashboard by:</p>
                  <p className="text-sm font-bold text-slate-800">Nikhil Kumar Shah</p>
                </div>

              </div>

              {/* Divider + copyright */}
              <div className="border-t border-slate-100 mt-8 pt-5 text-center">
                <p className="text-[11px] text-slate-400">
                  &copy; 2026 Sportify Society, IIT Madras BS. All rights reserved.
                </p>
              </div>
            </div>
          </footer>

        </DataProvider>
      </body>
    </html>
  );
}
