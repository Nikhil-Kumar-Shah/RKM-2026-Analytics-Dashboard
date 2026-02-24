// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — City Deep-Dive Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React, { useState, useMemo, useEffect, useTransition } from "react";
import { useData } from "@/lib/use-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { FunnelChart, SportByCityChart } from "@/components/charts";
import { MapPin, Search, Trophy, Medal } from "lucide-react";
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
  return (
    <div>
      {/* Table header */}
      <div className="grid grid-cols-[1fr_56px_56px_90px_80px] gap-3 px-3 pb-2 border-b border-slate-100 mb-1">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">House</span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Reg.</span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Att.</span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Rate</span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Attendance bar</span>
      </div>
      {/* Rows */}
      {data.map(h => {
        const dot = HOUSE_DOT[h.house] ?? 'bg-slate-400';
        const pct = Math.round((h.registered / maxReg) * 100);
        return (
          <div key={h.house} className="grid grid-cols-[1fr_56px_56px_90px_80px] gap-3 items-center px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors">
            {/* Name */}
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dot}`} />
              <span className="text-sm font-semibold text-slate-800 truncate">{h.house === 'Not Assigned' || !h.house ? 'Unassigned' : h.house}</span>
            </div>
            {/* Registered */}
            <span className="text-sm font-bold text-slate-700 text-right">{h.registered}</span>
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
              <div className={`absolute left-0 top-0 h-full rounded-full ${dot}`}
                style={{ width: `${(h.attended / maxReg) * 100}%` }} />
            </div>
          </div>
        );
      })}
      {/* Legend footnote */}
      <div className="flex items-center gap-4 px-3 pt-3 mt-1 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <div className="w-3 h-3 rounded-full bg-slate-300 opacity-40" /> Registered (faint)
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <div className="w-3 h-3 rounded-full bg-slate-500" /> Attended (solid)
        </div>
      </div>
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

function maskEmail(email: string): string {
  const at = email.indexOf("@");
  if (at < 0) return "****";
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  const visible = local.slice(0, Math.min(4, local.length));
  return `${visible}****@${domain}`;
}

function KpiCard({ label, value, colorCls }: { label: string; value: string | number; colorCls: string }) {
  return (
    <div className={`rounded-2xl p-5 border ${colorCls}`}>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
    </div>
  );
}

function AttendedBadge({ attended }: { attended: boolean }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
      attended ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-600 border border-red-100"
    }`}>
      {attended ? "✓ Attended" : "✗ No-show"}
    </span>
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

const PAGE_SIZE = 20;

export default function CityDeepDive() {
  const { data, metrics, isLoading } = useData();
  const [isPending, startTransition] = useTransition();
  const [selectedCity, setSelectedCity] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "attended" | "noshow">("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (metrics && metrics.cityStats.length > 0 && !selectedCity) {
      setSelectedCity(metrics.cityStats[0].city);
    }
  }, [metrics, selectedCity]);

  useEffect(() => { setPage(1); }, [selectedCity, search, statusFilter]);

  const cityStats    = useMemo(() => metrics?.cityStats.find((c: any) => c.city === selectedCity) ?? null, [metrics, selectedCity]);
  const cityData     = useMemo(() => (data ?? []).filter((d: any) => d.city === selectedCity), [data, selectedCity]);
  const cityWinners  = useMemo(() => ((metrics?.winnerStats ?? []) as WinnerRecord[]).filter(w => w.city === selectedCity), [metrics, selectedCity]);

  const cityHouseStats = useMemo(() => {
    const map = new Map<string, { registered: number; attended: number }>();
    for (const r of cityData) {
      const h = (r.house || "Unknown").trim();
      if (!map.has(h)) map.set(h, { registered: 0, attended: 0 });
      map.get(h)!.registered++;
      if (r.isAttended) map.get(h)!.attended++;
    }
    return Array.from(map.entries())
      .map(([house, v]) => ({ house, ...v, attendanceRate: v.registered > 0 ? (v.attended / v.registered) * 100 : 0 }))
      .sort((a, b) => b.registered - a.registered);
  }, [cityData]);

  const filtered  = useMemo(() =>
    cityData
      .filter(r => statusFilter === "all" || (statusFilter === "attended" ? r.isAttended : !r.isAttended))
      .filter(r => !search || r.name?.toLowerCase().includes(search.toLowerCase()) || r.email?.toLowerCase().includes(search.toLowerCase()))
  , [cityData, statusFilter, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged      = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">City-wise Performance Deep Dive</h1>
          <p className="text-slate-500 text-base max-w-2xl leading-relaxed">
            Select a city to examine local attendance performance. The charts and tables below show
            how registrations translated into attendance for the selected city, and how it compares
            to the overall average across all eight RKM 2026 locations.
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
                  Sport preference distribution shows the split between Badminton, Cricket, and Both categories among registered participants in {selectedCity}.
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

          {/* House Distribution */}
          {cityHouseStats.length > 0 && (
            <Card className="border-slate-100">
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-base font-semibold">House Affiliation — {selectedCity}</CardTitle>
                    <CardDescription className="mt-0.5">Attendance breakdown per IITM BS House &middot; {cityHouseStats.length} houses represented</CardDescription>
                  </div>
                  <div className="flex gap-4 shrink-0 text-right">
                    <div>
                      <div className="text-xs text-slate-400">Best rate</div>
                      <div className="text-sm font-bold text-emerald-700">
                        {[...cityHouseStats].sort((a,b)=>b.attendanceRate-a.attendanceRate)[0]?.house}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Most registrations</div>
                      <div className="text-sm font-bold text-indigo-700">
                        {cityHouseStats[0]?.house}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-5">
                <HouseScoreboard data={cityHouseStats} />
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
                      <div key={w.email + i} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-amber-100 shadow-sm">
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

          {/* Participant Table */}
          <Card className="border-slate-100">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-semibold">Participant-Level Details</CardTitle>
                  <CardDescription>{filtered.length} of {cityData.length} participants · Page {page}/{totalPages || 1}</CardDescription>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {([
                      ["all", "All"],
                      ["attended", "Attended"],
                      ["noshow", "No-show"],
                    ] as const).map(([f, label]) => (
                      <button key={f} onClick={() => startTransition(() => setStatusFilter(f))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${statusFilter === f ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                      {label}
                    </button>
                  ))}
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input value={search} onChange={e => startTransition(() => setSearch(e.target.value))} placeholder="Search name / email…"
                      className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 w-48" />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      {["ID","Name","City","House","Sport","Gender","Status"].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {paged.map((row, i) => (
                      <tr key={row.email} className="hover:bg-indigo-50/20 transition-colors">
                        <td className="px-4 py-3 text-slate-400 text-xs">{(page-1)*PAGE_SIZE + i + 1}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{row.name || "—"}</div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5 truncate max-w-[180px]">{maskEmail(row.email)}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{row.city}</td>
                        <td className="px-4 py-3"><HouseBadge house={row.house} /></td>
                        <td className="px-4 py-3"><SportBadge sport={row.sport} /></td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{row.gender || "—"}</td>
                        <td className="px-4 py-3"><AttendedBadge attended={row.isAttended} /></td>
                      </tr>
                    ))}
                    {paged.length === 0 && (
                      <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">No records match your filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50">
                  <p className="text-xs text-slate-500">Page {page} of {totalPages} · {filtered.length} records</p>
                  <div className="flex gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}
                      className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50">← Prev</button>
                    <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}
                      className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50">Next →</button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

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
