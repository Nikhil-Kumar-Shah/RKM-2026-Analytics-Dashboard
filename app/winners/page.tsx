// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — Winners Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React, { useState, useMemo, useTransition } from "react";
import { useData } from "@/lib/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Medal, Search, Users, MapPin, Dumbbell } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { WinnerRecord } from "@/app/api/data/route";

// ── Privacy helpers ─────────────────────────────────────────────────────────────
function maskEmail(email: string): string {
  const at = email.indexOf("@");
  if (at < 0) return "****";
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  const visible = local.slice(0, Math.min(4, local.length));
  return `${visible}****@${domain}`;
}

function maskPhone(phone: string): string {
  if (!phone || phone.length < 5) return "••••••";
  return phone.slice(0, 3) + "•".repeat(Math.max(phone.length - 5, 4)) + phone.slice(-2);
}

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
                <div key={w.email + i} className="flex items-center gap-2">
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
  const [isPending, startTransition] = useTransition();
  const [search, setSearch]           = useState("");
  const [cityFilter, setCityFilter]   = useState("All Cities");
  const [sportFilter, setSportFilter] = useState("All Sports");

  const winners: WinnerRecord[] = (metrics?.winnerStats ?? []) as WinnerRecord[];

  const cities = useMemo(() => ["All Cities", ...Array.from(new Set(winners.map(w => w.city))).sort()], [winners]);
  const sports = useMemo(() => ["All Sports", ...Array.from(new Set(winners.map(w => w.sport))).sort()], [winners]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return winners
      .filter(w => cityFilter  === "All Cities"  || w.city  === cityFilter)
      .filter(w => sportFilter === "All Sports" || w.sport === sportFilter)
      .filter(w => !q ||
        w.name.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q) ||
        w.sport.toLowerCase().includes(q) ||
        w.position.toLowerCase().includes(q)
      );
  }, [winners, cityFilter, sportFilter, search]);

  // City groups for trophy cards (no filters applied — always show full picture per city)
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
          This section highlights the cities and individuals who delivered the strongest competitive
          results across RKM 2026. Winners are drawn from cities that ran high-participation
          tournaments in Cricket, Badminton, and Squash — making each title a product of both strong
          local turnout and competitive performance. Records are listed exactly as captured in the
          official results dataset; contact details are partially masked for privacy.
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

      {/* ── Full Winners Table ── */}
      <div>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-800">Complete Winners Registry</h2>
          <p className="text-slate-500 text-sm mt-1 max-w-3xl">
            The complete winners list is searchable and filterable by city and sport. Contact
            details are partially masked for privacy. This registry serves as the official
            record of RKM 2026 tournament results.
          </p>
        </div>
      </div>
      <Card className="border-slate-100">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base font-semibold">Complete Winners List</CardTitle>
              <p className="text-sm text-slate-500 mt-0.5">{filtered.length} of {winners.length} records</p>
            </div>
            {/* Filters */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* City filter */}
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> City
                </label>
                <select
                  value={cityFilter}
                  onChange={e => startTransition(() => setCityFilter(e.target.value))}
                  className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 cursor-pointer"
                >
                  {cities.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {/* Sport filter */}
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap flex items-center gap-1">
                  <Trophy className="w-3 h-3" /> Sport
                </label>
                <select
                  value={sportFilter}
                  onChange={e => startTransition(() => setSportFilter(e.target.value))}
                  className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 cursor-pointer"
                >
                  {sports.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {/* Search */}
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap flex items-center gap-1">
                  <Search className="w-3 h-3" /> Search
                </label>
                <div className="relative">
                  <input
                    value={search}
                    onChange={e => startTransition(() => setSearch(e.target.value))}
                    placeholder="Name or city…"
                    className="pl-3 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 w-40"
                  />
                </div>
              </div>
              {/* Active filter chips */}
              {(cityFilter !== "All Cities" || sportFilter !== "All Sports" || search) && (
                <button
                  onClick={() => startTransition(() => { setCityFilter("All Cities"); setSportFilter("All Sports"); setSearch(""); })}
                  className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className={`overflow-x-auto${isPending ? " opacity-60 pointer-events-none transition-opacity duration-150" : " transition-opacity duration-150"}`}>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {["#", "Name", "City", "Sport", "Position", "Contact"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((w, i) => {
                  const sportStyle = SPORT_STYLE[w.sport] ?? SPORT_STYLE.Other;
                  return (
                    <tr key={w.email + i} className={`hover:bg-slate-50 transition-colors border-l-2 ${sportStyle.card}`}>
                      <td className="px-4 py-3 text-slate-400 text-xs">{i + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                            w.sport === "Cricket" ? "bg-emerald-500" : w.sport === "Badminton" ? "bg-indigo-500" : "bg-orange-500"
                          }`}>
                            {w.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{w.name}</div>
                            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                              {maskEmail(w.email)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-slate-600 text-xs">
                          <MapPin className="w-3 h-3 text-slate-400" /> {w.city}
                        </span>
                      </td>
                      <td className="px-4 py-3"><SportBadge sport={w.sport} /></td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                          <Trophy className="w-3 h-3" /> {w.position}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs font-mono">
                        {w.contact ? maskPhone(w.contact) : "—"}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-400">No records match your filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
