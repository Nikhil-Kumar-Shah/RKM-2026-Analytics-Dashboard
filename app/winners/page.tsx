// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — Winners Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React, { useMemo } from "react";
import { useData } from "@/lib/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Medal, Users, Dumbbell } from "lucide-react";
import { SportPieChart } from "@/components/charts";
import { Skeleton } from "@/components/ui/skeleton";
import type { WinnerRecord } from "@/app/api/data/route";

// ── Sport styling ──────────────────────────────────────────────────────────────
const SPORT_STYLE: Record<string, { badge: string; card: string; dot: string }> = {
  Cricket:   { badge: "bg-emerald-100 text-emerald-800 border-emerald-200",  card: "border-l-emerald-500",  dot: "bg-emerald-500" },
  Badminton: { badge: "bg-indigo-100  text-indigo-800  border-indigo-200",   card: "border-l-indigo-500",   dot: "bg-indigo-500" },
  Squash:    { badge: "bg-orange-100  text-orange-800  border-orange-200",   card: "border-l-orange-500",   dot: "bg-orange-500" },
  Other:     { badge: "bg-slate-100   text-slate-700   border-slate-200",    card: "border-l-slate-400",    dot: "bg-slate-400" },
};

function SportBadge({ sport }: { sport: string }) {
  const s = SPORT_STYLE[sport] ?? SPORT_STYLE.Other;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${s.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {sport}
    </span>
  );
}

function StatCard({ label, value, sub, Icon, colorCls }: {
  label: string; value: string | number; sub?: string;
  Icon: React.ElementType; colorCls: string;
}) {
  return (
    <div className={`rounded-2xl p-5 border ${colorCls}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
        <div className="p-2.5 rounded-xl bg-white/70 shadow-sm shrink-0">
          <Icon className="w-4 h-4 text-slate-600" />
        </div>
      </div>
    </div>
  );
}

// ── City Trophy Card ──────────────────────────────────────────────────────────
function CityTrophyCard({ city, winners }: { city: string; winners: WinnerRecord[] }) {
  const bySport = winners.reduce<Record<string, WinnerRecord[]>>((acc, w) => {
    (acc[w.sport] = acc[w.sport] || []).push(w);
    return acc;
  }, {});

  return (
    <Card className="border-slate-100 shadow-sm">
      <CardHeader className="pb-3 border-b border-slate-100">
        <CardTitle className="flex items-center gap-2 text-base font-bold">
          <Trophy className="w-4 h-4 text-amber-500" />
          {city}
          <span className="ml-auto text-xs font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            {winners.length} winner{winners.length !== 1 ? "s" : ""}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {Object.entries(bySport).map(([sport, ws]) => (
          <div key={sport}>
            <div className="flex items-center gap-2 mb-2">
              <SportBadge sport={sport} />
            </div>
            <div className="space-y-1.5 pl-1">
              {ws.map((w, i) => (
                <div key={`${w.name}-${i}`} className="flex items-center gap-2">
                  <Medal className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-sm font-medium text-slate-800">{w.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function Winners() {
  const { metrics, isLoading } = useData();

  const winners: WinnerRecord[] = (metrics?.winnerStats ?? []) as WinnerRecord[];

  // City groups for trophy cards
  const cityGroups = useMemo(() => {
    const map: Record<string, WinnerRecord[]> = {};
    for (const w of winners) (map[w.city] = map[w.city] || []).push(w);
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [winners]);

  // Totals
  const totalBySport = useMemo(() => {
    const m: Record<string, number> = {};
    for (const w of winners) m[w.sport] = (m[w.sport] || 0) + 1;
    return m;
  }, [winners]);

  if (isLoading || !metrics) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-72" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* ── Header ── */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium">
          <span className="bg-amber-50 text-amber-700 border border-amber-100 px-2.5 py-0.5 rounded-full font-semibold">Official Results</span>
          <span>·</span>
          <span>RKM 2026 · All Cities · Cricket, Badminton &amp; Squash</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 text-white p-2.5 rounded-xl shadow-lg shadow-amber-200">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900">Tournament Winners</h1>
            <p className="text-slate-500 text-base mt-1">
              RKM 2026 — Champions across all cities and sports
            </p>
          </div>
        </div>
        <p className="text-slate-500 max-w-4xl text-base leading-relaxed">
          Celebrating Performance: the winners below represent cities where strong local turnout
          combined with competitive execution across Cricket, Badminton, and Squash. Their
          results are drawn from the official RKM 2026 dataset and serve as both a recognition
          of individual achievement and a reflection of the cities with the highest competitive
          engagement this year.
        </p>
      </div>

      {/* ── Summary KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          label="Total Winners"
          value={winners.length}
          sub={`Across ${cityGroups.length} cities`}
          Icon={Trophy}
          colorCls="bg-amber-50 border-amber-100"
        />
        <StatCard
          label="Cricket"
          value={totalBySport["Cricket"] ?? 0}
          sub="Tournament winners"
          Icon={Users}
          colorCls="bg-emerald-50 border-emerald-100"
        />
        <StatCard
          label="Badminton"
          value={totalBySport["Badminton"] ?? 0}
          sub="Tournament winners"
          Icon={Dumbbell}
          colorCls="bg-indigo-50 border-indigo-100"
        />
        <StatCard
          label="Squash"
          value={totalBySport["Squash"] ?? 0}
          sub="Tournament winners"
          Icon={Medal}
          colorCls="bg-orange-50 border-orange-100"
        />
      </div>
      {cityGroups.length === 0 && (
        <p className="text-center text-slate-500 mt-8">No winner data available in the dataset.</p>
      )}



      {/* ── City Trophy Cards ── */}
      <div>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-800">Winners by City &amp; Sport</h2>
          <p className="text-slate-500 text-sm mt-1 max-w-3xl">
            Each card below shows the tournament winners from a single city, grouped by sport.
            Winners are listed as recorded in the official results dataset for RKM 2026.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {cityGroups.map(([city, ws]) => (
            <CityTrophyCard key={city} city={city} winners={ws} />
          ))}
        </div>
      </div>

      {/* Complete Winners List table removed for privacy/security */}

    </div>
  );
}
