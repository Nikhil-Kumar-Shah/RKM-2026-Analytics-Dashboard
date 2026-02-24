// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — Methodology Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React, { useMemo } from "react";
import { useData } from "@/lib/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, FileSpreadsheet, ClipboardList, Calendar, MapPin, Eye } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const CITY_EVENT_DATES: Record<string, string> = {
  'Chennai':   '22 Feb 2026',
  'Delhi':     '21 Feb 2026',
  'Hyderabad': '22 Feb 2026',
  'Jaipur':    '22 Feb 2026',
  'Kolkata':   '22 Feb 2026',
  'Lucknow':   '18 Feb 2026',
  'Mumbai':    '21 Feb 2026',
  'Patna':     '22 Feb 2026',
};

function maskEmail(email: string): string {
  if (!email) return "—";
  const at = email.indexOf("@");
  if (at < 0) return "****";
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  return `${local.slice(0, Math.min(4, local.length))}****@${domain}`;
}

function StatCard({ label, value, Icon, colorCls }: { label: string; value: string | number; Icon: React.ElementType; colorCls: string }) {
  return (
    <div className={`rounded-2xl p-6 border ${colorCls}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-white/70 shadow-sm shrink-0"><Icon className="w-4 h-4 text-slate-600" /></div>
      </div>
    </div>
  );
}

export default function Methodology() {
  const { data, metrics, isLoading } = useData();

  const preview = useMemo(() => {
    if (!data) return [];
    return data.slice(0, 25);
  }, [data]);

  if (isLoading || !metrics) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-72" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{Array.from({length:3}).map((_,i)=><Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* Section Badge */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-3 py-1 font-medium">Appendix</span>
        <span className="text-slate-300">·</span>
        <span className="text-slate-500">Report Methodology &amp; Data Integrity</span>
      </div>

      {/* Title */}
      <div className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Data &amp; Methodology</h1>
        <p className="text-slate-600 max-w-3xl text-base leading-relaxed">
          This appendix documents how raw CSV exports from Google Forms were ingested, cleaned, and
          transformed to produce every metric shown across this dashboard. Two primary data sources were
          used — a central Registration dataset and eight city-level Attendance response files — which
          were merged on a common email identifier after standardisation. All derived metrics are computed
          at query time with no manual overrides; the figures on every page are reproducible from the
          source CSVs linked in this appendix.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Records Analyzed" value={metrics.dataQuality.totalRegistrations.toLocaleString()} Icon={FileSpreadsheet} colorCls="bg-indigo-50 border-indigo-100" />
        <StatCard label="Cities Covered"          value={metrics.cityStats.length}                               Icon={MapPin}          colorCls="bg-sky-50 border-sky-100" />
        <StatCard label="Attendance Records"       value={metrics.totalAttended.toLocaleString()}                 Icon={ClipboardList}   colorCls="bg-emerald-50 border-emerald-100" />
        <StatCard label="Duplicate Emails Found"   value={metrics.dataQuality.duplicateEmails}                   Icon={Database}        colorCls="bg-amber-50 border-amber-100" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Data Sources */}
        <Card className="border-slate-100">
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <FileSpreadsheet className="w-4 h-4 text-blue-500" /> Data Sources
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>This analysis is based on two primary data sources:</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5 shrink-0">▸</span>
                <span>A consolidated <strong>Registration Dataset</strong> containing participant registration details including name, email, city, sport preference, gender, and house affiliation.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5 shrink-0">▸</span>
                <span><strong>City-wise Attendance Datasets</strong> — individual attendance response files for each city: Hyderabad, Chennai, Delhi, Mumbai, Kolkata, Jaipur, Lucknow, and Patna.</span>
              </li>
            </ul>
            <p>These datasets were merged using a common unique identifier (email address) to create a unified master dataset for analysis.</p>
            <p className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-700">
              <strong>Merge logic:</strong> City attendance files were joined to the central Registration dataset on the participant’s email address, lowercased and trimmed on both sides.
              <br /><br />
              <strong>Attendance definition:</strong> A participant is counted as “Attended” if and only if their email appears in the corresponding city’s Google Forms attendance response file. No entry in the attendance file means the participant is classified as a No-show, regardless of any other signal.
            </p>
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-amber-800 text-xs">
              <strong>Note:</strong> Delhi uses a separate IITM-specific email column and is parsed with a dedicated handler.
            </div>
          </CardContent>
        </Card>

        {/* Data Processing */}
        <Card className="border-slate-100">
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Database className="w-4 h-4 text-indigo-500" /> Data Processing &amp; Assumptions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>The following steps were applied during data preparation:</p>
            <ol className="space-y-2 list-none">
              {[
                "Registration and attendance datasets were cleaned and standardised — emails lowercased and trimmed.",
                "Records were matched using a unique participant identifier (email address).",
                "A unified dataset was created with derived fields: Attendance Status (Attended / No-show), City, and Conversion Status.",
                "Participants with registration records but no attendance record were treated as No-shows.",
                "Basic checks were performed for missing values, duplicate records, and late submissions.",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-bold text-indigo-600 shrink-0 w-5">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
                <p className="text-xs text-slate-400">Late Submissions</p>
                <p className="text-xl font-bold text-slate-900">{metrics.dataQuality.lateSubmissions}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
                <p className="text-xs text-slate-400">Missing Phone</p>
                <p className="text-xl font-bold text-slate-900">{metrics.dataQuality.missingPhone}</p>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600 space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Assumptions</p>
              <ul className="space-y-1.5">
                <li className="flex items-start gap-2"><span className="text-indigo-400 mt-0.5 shrink-0">▸</span><span>Missing attendance records are treated as No-shows — no entry in a city's attendance file means the participant did not attend.</span></li>
                <li className="flex items-start gap-2"><span className="text-indigo-400 mt-0.5 shrink-0">▸</span><span>Duplicate entries are resolved by unique email identifier — the most recent record is retained.</span></li>
                <li className="flex items-start gap-2"><span className="text-indigo-400 mt-0.5 shrink-0">▸</span><span>Participants who registered but whose email did not match any city dataset are counted as No-shows in the aggregate funnel.</span></li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* City Event Dates */}
        <Card className="border-slate-100 md:col-span-2">
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Calendar className="w-4 h-4 text-emerald-500" /> City Event Dates
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    {["City","Event Date","Registered","Attended","Attendance Rate"].map(h=>(
                      <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {metrics.cityStats.map((cs: any) => (
                    <tr key={cs.city} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-medium text-slate-800">{cs.city}</td>
                      <td className="py-2.5 px-3 text-slate-500">{CITY_EVENT_DATES[cs.city] ?? 'Feb 2026'}</td>
                      <td className="py-2.5 px-3 text-slate-700">{cs.registered}</td>
                      <td className="py-2.5 px-3 text-slate-700">{cs.attended}</td>
                      <td className="py-2.5 px-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cs.attendanceRate >= 50 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                          {cs.attendanceRate.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Data Preview Table */}
      <Card className="border-slate-100">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-indigo-500" />
            <CardTitle className="text-base font-semibold">Preview of Cleaned Master Dataset</CardTitle>
          </div>
          <p className="text-sm text-slate-500 mt-1.5">
            Showing first {preview.length} of{" "}
            <strong className="text-slate-700">{data?.length.toLocaleString()}</strong> total records after cleaning and joining.
            All emails are masked for privacy.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {["#","Name","Email","City","House","Sport","Gender","Status"].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {preview.map((row: any, i: number) => (
                  <tr key={i} className={`transition-colors hover:bg-indigo-50/30 ${
                    row.isAttended ? "border-l-2 border-l-emerald-300" : "border-l-2 border-l-red-200"
                  }`}>
                    <td className="py-2.5 px-4 text-slate-400 text-xs tabular-nums">{i + 1}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                          row.isAttended ? "bg-emerald-500" : "bg-slate-300"
                        }`}>
                          {(row.name || "?").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-900 max-w-[140px] truncate">{row.name || "—"}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-[11px] text-slate-400 font-mono">{maskEmail(row.email)}</td>
                    <td className="py-2.5 px-4">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                        <MapPin className="w-3 h-3 text-slate-400" />{row.city}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      {row.house ? (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                          {row.house}
                        </span>
                      ) : <span className="text-slate-300 text-xs">—</span>}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        row.sport === "Badminton" ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                        row.sport === "Cricket"   ? "bg-sky-50 text-sky-700 border-sky-200" :
                        "bg-violet-50 text-violet-700 border-violet-200"
                      }`}>{row.sport || "—"}</span>
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-500">{row.gender || "—"}</td>
                    <td className="py-2.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        row.isAttended
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-red-50 text-red-600 border-red-100"
                      }`}>
                        {row.isAttended ? "✓ Attended" : "✗ No-show"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60 text-[11px] text-slate-400 text-right">
            Showing {preview.length} of {data?.length.toLocaleString()} records · All personal data masked
          </div>
        </CardContent>
      </Card>

      {/* Metrics Definitions */}
      <Card className="border-slate-100">
        <CardHeader className="border-b border-slate-100 pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <ClipboardList className="w-4 h-4 text-violet-500" /> Metrics Definitions
          </CardTitle>
          <p className="text-sm text-slate-500 mt-1">
            Formal definitions for every computed metric referenced in this dashboard.
          </p>
        </CardHeader>
        <CardContent className="pt-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  {["Metric", "Definition", "Formula / Source"].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {[
                  {
                    metric: "Attendance Rate",
                    definition: "Proportion of registered participants who were marked present at the city event.",
                    formula: "Attended ÷ Registered × 100",
                  },
                  {
                    metric: "No-show Rate",
                    definition: "Proportion of registered participants who did not attend. Complement of Attendance Rate.",
                    formula: "(Registered − Attended) ÷ Registered × 100",
                  },
                  {
                    metric: "Conversion Gap",
                    definition: "Percentage-point difference between a city's attendance rate and the cross-city average. Positive = above average.",
                    formula: "City Rate − Mean(All City Rates)",
                  },
                  {
                    metric: "Cross-city Variance (Spread)",
                    definition: "The percentage-point range between the highest and lowest performing cities, used to quantify consistency of event execution.",
                    formula: "Max(City Rate) − Min(City Rate)",
                  },
                  {
                    metric: "Registration",
                    definition: "A participant is considered \"registered\" if their email appears in the central Registration Dataset, regardless of attendance status.",
                    formula: "COUNT(registration_dataset rows)",
                  },
                  {
                    metric: "City Risk Level",
                    definition: "A qualitative classification (High / Medium / Low) assigned per city based on its attendance rate relative to the 50% threshold.",
                    formula: "Rate < 40% → High · 40–55% → Medium · > 55% → Low",
                  },
                ].map(({ metric, definition, formula }) => (
                  <tr key={metric} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-semibold text-slate-800 whitespace-nowrap">{metric}</td>
                    <td className="py-3 px-3 text-slate-600 leading-snug">{definition}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-indigo-600 bg-indigo-50/40 rounded">{formula}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
