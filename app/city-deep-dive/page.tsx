// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — City Deep-Dive Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React, { useState, useMemo, useEffect, useTransition } from "react";
import { useData } from "@/lib/use-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { FunnelChart, SportByCityChart, HouseBarChart, HouseRegAttChart } from "@/components/charts";
import { MapPin, Trophy, Medal } from "lucide-react";
import type { WinnerRecord } from "@/app/api/data/route";
import { Skeleton } from "@/components/ui/skeleton";

const HOUSE_DOT: Record<string, string> = {
  Sundarbans: 'bg-emerald-500', Kaziranga: 'bg-amber-500',  Nilgiri:   'bg-indigo-500',
  Nallamala:  'bg-violet-500',  Corbett:   'bg-sky-500',    Kanha:     'bg-rose-500',
  Bandipur:   'bg-cyan-500',    Saranda:   'bg-lime-600',   Gir:       'bg-pink-500',
  Wayanad:    'bg-teal-500',    Pichavaram:'bg-orange-500', Namdapha:  'bg-purple-400',
};

function HouseScoreboard({ data }: { data: { house: string; registered: number; attended: number; attendanceRate: number }[] }) {
  const maxReg = Math.max(...data.map(h => h.registered), 1);
  const showAttendance = data.some(h => h.attended > 0);
  const gridCols = showAttendance ? '1fr_56px_56px_90px_80px' : '1fr_56px';

  return (
    <div>
      {/* Table header */}
      <div className={`grid grid-cols-[${gridCols}] gap-3 px-3 pb-2 border-b border-slate-100 mb-1`}>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">House</span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Reg.</span>
        {showAttendance && (
          <>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Att.</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Rate</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Attendance bar</span>
          </>
        )}
      </div>
      {/* Rows */}
      {data.map(h => {
        const dot = HOUSE_DOT[h.house] ?? 'bg-slate-400';
        const pct = Math.round((h.registered / maxReg) * 100);
        return (
          <div key={h.house} className={`grid grid-cols-[${gridCols}] gap-3 items-center px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors`}>
            {/* Name */}
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dot}`} />
              <span className="text-sm font-semibold text-slate-800 truncate">{h.house === 'Not Assigned' || !h.house ? 'Unassigned' : h.house}</span>
            </div>
            {/* Registered */}
            <span className="text-sm font-bold text-slate-700 text-right">{h.registered}</span>
            {showAttendance && (
              <>
                {/* Attended */}
                <span className="text-sm font-semibold text-indigo-600 text-right">{h.attended}</span>
                {/* Rate badge */}
                <div className="flex justify-center">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    h.attendanceRate >= 60 ? 'bg-emerald-100 text-emerald-700' :
                    h.attendanceRate >= 40 ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-600'
                  }`}>{h.attendanceRate.toFixed(0)}%</span>
                </div>
                {/* Progress bar — proportional to registrations */}
                <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`absolute left-0 top-0 h-full rounded-full opacity-25 ${dot}`} style={{ width: `${pct}%` }} />
                  <div className={`absolute left-0 top-0 h-full rounded-full ${dot}`} style={{ width: `${(h.attended / maxReg) * 100}%` }} />
                </div>
              </>
            )}
          </div>
        );
      })}
      {/* Legend footnote */}
      {showAttendance && (
        <div className="flex items-center gap-4 px-3 pt-3 mt-1 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <div className="w-3 h-3 rounded-full bg-slate-300 opacity-40" /> Registered (faint)
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <div className="w-3 h-3 rounded-full bg-slate-500" /> Attended (solid)
          </div>
        </div>
      )}
    </div>
  );
}

const HOUSE_STYLE: Record<string, string> = {
  Sundarbans: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Kaziranga:  "bg-amber-50  text-amber-700  border-amber-200",
  Nilgiri:    "bg-indigo-50 text-indigo-700 border-indigo-200",
  Nallamala:  "bg-violet-50 text-violet-700 border-violet-200",
};

function HouseBadge({ house }: { house: string }) {
  const cls = HOUSE_STYLE[house] ?? "bg-slate-50 text-slate-500 border-slate-200";
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {house || "—"}
    </span>
  );
}

function KpiCard({ label, value, colorCls }: { label: string; value: string | number; colorCls: string }) {
  return (
    <div className={`rounded-2xl p-5 border ${colorCls}`}>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
    </div>
  );
}

function SportBadge({ sport }: { sport: string }) {
  const map: Record<string, string> = {
    Badminton: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Cricket:   "bg-sky-50 text-sky-700 border-sky-200",
    Both:      "bg-violet-50 text-violet-700 border-violet-200",
  };
  return <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${map[sport] || "bg-slate-50 text-slate-600 border-slate-200"}`}>{sport || "—"}</span>;
}

export default function CityDeepDive() {
  const { data, metrics, isLoading } = useData();
  const [isPending, startTransition] = useTransition();
  const [selectedCity, setSelectedCity] = useState("");

  useEffect(() => {
    if (metrics && metrics.cityStats.length > 0 && !selectedCity) {
      setSelectedCity(metrics.cityStats[0].city);
    }
  }, [metrics, selectedCity]);

  const cityStats    = useMemo(() => metrics?.cityStats.find((c: any) => c.city === selectedCity) ?? null, [metrics, selectedCity]);
  const cityData     = useMemo(() => (data ?? []).filter((d: any) => d.city === selectedCity), [data, selectedCity]);
  const cityWinners  = useMemo(() => ((metrics?.winnerStats ?? []) as WinnerRecord[]).filter(w => w.city === selectedCity), [metrics, selectedCity]);

  const cityHouseStats = useMemo(() => {
    const map = new Map<string, { registered: number; attended: number }>();
    for (const r of cityData) {
      const h = (r.house || "Unknown").trim();
      if (!map.has(h)) map.set(h, { registered: 0, attended: 0 });
      map.get(h)!.registered++;
      // attendance per house not trackable without identifiers
    }
    return Array.from(map.entries())
      .map(([house, v]) => ({ house, ...v, attendanceRate: 0 }))
      .sort((a, b) => b.registered - a.registered);
  }, [cityData]);

  if (isLoading || !metrics) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-72" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const diff = cityStats ? cityStats.attendanceRate - metrics.overallAttendanceRate : 0;
  const above = diff >= 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* Title + City Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">City-wise Performance Deep Dive</h1>
          <p className="text-slate-500 text-base max-w-2xl leading-relaxed">
            Choose a city and explore how registrations translated into attendance. The
            charts below use raw attendance rows from the selected city's file rather than
            attempting a privacy‑sensitive match against the registration dataset. A
            clean, horizontal bar chart compares registrations and attendance for each house
            (attendance is estimated at house level because the data itself does not contain
            house tags).
          </p>
        </div>
        <div className="shrink-0 w-full sm:w-56">
          <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Select City</label>
          <Select value={selectedCity} onChange={e => startTransition(() => setSelectedCity(e.target.value))} className="w-full rounded-xl border-slate-200 text-sm">
            {metrics.cityStats.map((c: any) => <option key={c.city} value={c.city}>{c.city}</option>)}
          </Select>
        </div>
      </div>

      {cityStats && (
        <div className={`space-y-8 ${isPending ? "opacity-60 pointer-events-none transition-opacity duration-150" : "transition-opacity duration-150"}`}>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Registrations" value={cityStats.registered}                       colorCls="bg-slate-50 border-slate-200" />
            <KpiCard label="Total Attended"       value={cityStats.attended}                         colorCls="bg-indigo-50 border-indigo-100" />
            <KpiCard label="Attendance Rate"      value={`${cityStats.attendanceRate.toFixed(1)}%`}  colorCls="bg-emerald-50 border-emerald-100" />
            <KpiCard label="No-show Rate"         value={`${cityStats.noShowRate.toFixed(1)}%`}      colorCls="bg-red-50 border-red-100" />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-slate-100">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Registrations vs Attendance — {selectedCity}</CardTitle>
              </CardHeader>
              <CardContent>
                <FunnelChart registered={cityStats.registered} attended={cityStats.attended} />
                <p className="text-sm text-slate-500 mt-4 leading-relaxed">
                  This chart highlights the conversion performance for {selectedCity}, showing the gap between registered participants and actual attendees.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-100">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Sport Mix — {selectedCity}</CardTitle>
                <CardDescription>Registrations by sport preference</CardDescription>
              </CardHeader>
              <CardContent>
                <SportByCityChart data={[cityStats]} />
                <p className="text-sm text-slate-500 mt-4 leading-relaxed">
                  Sport preference distribution shows the split between Badminton, Cricket, and Both
                  categories among registered participants in {selectedCity}.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Interpretation block */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 px-6 py-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Interpretation</p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Compared to the overall average of{" "}
              <strong>{metrics.overallAttendanceRate.toFixed(1)}%</strong>,{" "}
              <strong>{selectedCity}</strong> shows{" "}
              <strong className={above ? "text-emerald-700" : "text-red-600"}>
                {above ? "above-average" : "below-average"} attendance effectiveness
              </strong>{" "}
              ({above ? "+" : ""}{diff.toFixed(1)} pp). This insight can guide targeted outreach
              and operational priorities for future events in this city.
            </p>
          </div>

          {/* House Distribution removed per updated requirements */}
          
          {/* Professional house comparison chart, grouped bars */}
          {cityHouseStats.length > 0 && (
            <Card className="border-slate-100">
              <CardHeader>
                <CardTitle className="text-base font-semibold">House registrations vs attendance — {selectedCity}</CardTitle>
                <CardDescription>Stacked horizontal bar showing registration vs attendance</CardDescription>
              </CardHeader>
              <CardContent>
                <HouseRegAttChart
                  data={cityHouseStats.map(h => ({
                    house: h.house,
                    registered: h.registered,
                    attended: Math.round(cityStats.attended * (h.registered / (cityStats.registered || 1))),
                  }))}
                />
                <p className="text-sm text-slate-500 mt-4 leading-relaxed">
                  Each horizontal bar corresponds to a house; the darker segment represents
                  registered participants and the blue portion shows the attended count. This
                  single‑bar format highlights the registration‑vs‑attendance gap for the city.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Winners Spotlight */}
          {cityWinners.length > 0 && (
            <Card className="border-amber-100 bg-gradient-to-br from-amber-50 to-orange-50">
              <CardHeader className="pb-3 border-b border-amber-100">
                <CardTitle className="flex items-center gap-2 text-base font-bold text-amber-900">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  Tournament Winners — {selectedCity}
                  <span className="ml-auto text-xs font-medium text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                    {cityWinners.length} winner{cityWinners.length !== 1 ? "s" : ""}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {cityWinners.map((w, i) => {
                    const sportColor = w.sport === "Cricket" ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : w.sport === "Badminton" ? "bg-indigo-100 text-indigo-800 border-indigo-200"
                      : "bg-orange-100 text-orange-800 border-orange-200";
                    return (
                      <div key={`${w.name}-${i}`} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-amber-100 shadow-sm">
                        <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {w.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 text-sm truncate">{w.name}</div>
                          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${sportColor}`}>
                            <Medal className="w-2.5 h-2.5" /> {w.position}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Participant-Level Details table removed for privacy/security */}

          {/* Insight Text Block */}
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-2">Interpretation</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Compared to the overall average of <strong>{metrics.overallAttendanceRate.toFixed(1)}%</strong>,
              {" "}<strong>{selectedCity}</strong> performs{" "}
              <span className={above ? "text-emerald-700 font-semibold" : "text-red-600 font-semibold"}>
                {above ? "above" : "below"} average
              </span>{" "}
              in terms of attendance conversion, with a rate of <strong>{cityStats.attendanceRate.toFixed(1)}%</strong>
              {" "}({above ? "+" : ""}{diff.toFixed(1)} percentage points).
              {" "}The observed {above ? "strength" : "gap"} suggests that {above
                ? `the strategies employed in ${selectedCity} are effective and can serve as a model for other cities.`
                : `localised factors may be influencing participant turnout in ${selectedCity} and should be investigated further.`
              }
            </p>
          </div>

        </div>
      )}
    </div>
  );
}
