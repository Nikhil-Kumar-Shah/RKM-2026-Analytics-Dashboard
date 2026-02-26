// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — Overview Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React from "react";
import { useData } from "@/lib/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RegistrationVsAttendanceChart, AttendanceRateChart } from "@/components/charts";
import { Users, UserCheck, TrendingUp, Trophy, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ label, value, sub, colorCls, Icon }: { label: string; value: string | number; sub?: string; colorCls: string; Icon: React.ElementType }) {
  return (
    <div className={`rounded-2xl p-5 border ${colorCls}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 truncate">{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
        </div>
        <div className="p-2 rounded-xl bg-white/70 shadow-sm shrink-0">
          <Icon className="w-4 h-4 text-slate-600" />
        </div>
      </div>
    </div>
  );
}

export default function Overview() {
  const { metrics, isLoading } = useData();

  if (isLoading || !metrics) {
    return (
      <div className="space-y-8">
        <div className="space-y-3"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-5 w-full max-w-3xl" /></div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{Array.from({length:2}).map((_,i)=><Skeleton key={i} className="h-96 rounded-2xl" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* ── Title ── */}
      <div className="space-y-4">
        {/* Report metadata strip */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium">
          <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 px-2.5 py-0.5 rounded-full font-semibold">Executive Summary</span>
          <span>·</span>
          <span>Sportify Rashtriya Khel Mahotsav 2026</span>
          <span>·</span>
          <span>February 2026</span>
          <span>·</span>
          <span>8 Cities</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          RKM 2026 Registration &amp; Attendance
          <span className="block text-2xl font-semibold text-slate-500 mt-1">Executive Summary</span>
        </h1>
        <p className="text-slate-600 max-w-4xl text-base leading-relaxed">
          Though registrations were strong across all eight cities, overall attendance conversion came
          in at a moderate level — suggesting that strong initial intent did not fully translate into
          physical participation. This report surfaces where, why, and by how much conversion fell
          short, and provides a city-by-city breakdown to identify which locations excelled and which
          need targeted intervention. Data is compiled from registration records and city-level
          Google Forms attendance responses.
        </p>
      </div>

      {/* ── Overall Summary Callout ── */}
      <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-6">
        <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2">Overall Summary</p>
        <p className="text-slate-700 text-sm leading-relaxed max-w-4xl">
          This dashboard shows how effectively registrations converted into attendance for RKM 2026
          across all cities. The overall attendance rate reflects engagement levels after initial
          interest. City-to-city variation highlights where local strategies were most and least
          effective — and where organisational energy should be focused for the next event cycle.
        </p>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard label="Total Registrations"   value={metrics.totalRegistrations.toLocaleString()} sub="Across 8 cities, Feb 2026" colorCls="bg-slate-50 border-slate-200"   Icon={Users} />
        <StatCard label="Total Attended"         value={metrics.totalAttended.toLocaleString()}       sub={`${metrics.overallAttendanceRate.toFixed(1)}% of registrations`} colorCls="bg-indigo-50 border-indigo-100" Icon={UserCheck} />
        <StatCard label="Overall Attendance Rate" value={`${metrics.overallAttendanceRate.toFixed(1)}%`} sub={metrics.overallAttendanceRate >= 60 ? "Strong — above 60% benchmark" : "Moderate — below 60% benchmark"} colorCls="bg-emerald-50 border-emerald-100" Icon={TrendingUp} />
        <StatCard
          label="Best Performing City"
          value={metrics.bestCity?.city ?? "—"}
          sub={`${metrics.bestCity?.attendanceRate.toFixed(1)}%`}
          colorCls="bg-sky-50 border-sky-100" Icon={Trophy}
        />
        <StatCard
          label="City Needing Most Attention"
          value={metrics.worstCity?.city ?? "—"}
          sub={`${metrics.worstCity?.attendanceRate.toFixed(1)}%`}
          colorCls="bg-amber-50 border-amber-100" Icon={AlertCircle}
        />
      </div>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Registrations vs Attendance by City</CardTitle>
          </CardHeader>
          <CardContent>
            <RegistrationVsAttendanceChart data={metrics.cityStats} />
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              This chart shows registration volume versus actual attendance for each city. A larger
              gap between the two bars indicates higher no-show behaviour — strong initial interest
              that did not convert into physical attendance. Cities with nearly equal bars have
              executed the registration-to-attendance conversion effectively.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Attendance Rate by City</CardTitle>
          </CardHeader>
          <CardContent>
            <AttendanceRateChart data={metrics.cityStats} />
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              This chart shows the attendance rate as a percentage of total registrations,
              highlighting relative conversion performance across cities. A rate above 50% is
              considered a baseline benchmark; cities exceeding 60% demonstrate strong operational
              execution. The spread of rates confirms that local execution quality is the
              primary variable driving outcomes.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Key Findings ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <span className="w-1 h-6 rounded-full bg-indigo-500 shrink-0" />
          <h3 className="text-lg font-bold text-slate-900">Key Summary Findings</h3>
        </div>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed max-w-3xl">
          The following findings emerge from the aggregated registration and attendance records
          across all eight RKM 2026 cities. These form the basis for deeper analysis in
          subsequent sections of this report.
        </p>
        <ul className="space-y-5">
          {[
            {
              color: "bg-indigo-500",
              label: "Overall Conversion",
              text: <>The overall attendance rate across all cities is <strong>{metrics.overallAttendanceRate.toFixed(1)}%</strong>. While registrations reflect strong initial intent, a meaningful share of participants did not ultimately attend — indicating a system-wide conversion challenge that warrants structured intervention.</>,
            },
            {
              color: "bg-emerald-500",
              label: "Top Performer",
              text: metrics.bestCity ? (
                <><strong>{metrics.bestCity.city}</strong> achieved the highest attendance rate at <strong>{metrics.bestCity.attendanceRate.toFixed(1)}%</strong>, outperforming the overall average by <strong>{(metrics.bestCity.attendanceRate - metrics.overallAttendanceRate).toFixed(1)} percentage points</strong>. This city's approach serves as the performance benchmark for others.</>
              ) : (
                <>No city data available to determine a top performer.</>
              ),
            },
            {
              color: "bg-red-500",
              label: "Priority City",
              text: metrics.worstCity ? (
                <><strong>{metrics.worstCity.city}</strong> recorded the lowest attendance rate at <strong>{metrics.worstCity.attendanceRate.toFixed(1)}%</strong>. This gap relative to the overall average highlights an opportunity to strengthen operational, logistical, and engagement strategies ahead of the next event cycle.</>
              ) : (
                <>No city data available to identify a priority city.</>
              ),
            },
            {
              color: "bg-amber-500",
              label: "Cross-city Variance",
              text: (metrics.bestCity && metrics.worstCity) ? (
                <>There is a spread of <strong>{(metrics.bestCity.attendanceRate - metrics.worstCity.attendanceRate).toFixed(1)} percentage points</strong> between the highest and lowest-performing cities — a significant range that confirms performance is highly location-dependent. A uniform national strategy is insufficient; city-specific interventions are required.</>
              ) : (
                <>Not enough city data to compute cross-city variance.</>
              ),
            },
            {
              color: "bg-violet-500",
              label: "Scale of Event",
              text: <><strong>{metrics.totalRegistrations.toLocaleString()}</strong> participants registered and <strong>{metrics.totalAttended.toLocaleString()}</strong> attended across 8 cities — making RKM 2026 one of the largest Pan-India sports events organised by Sportify Society at IIT Madras BS.</>,
            },
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className={`w-2 h-2 rounded-full ${item.color} mt-2 shrink-0`} />
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{item.label} — </span>
                <span className="text-slate-600 text-sm leading-relaxed">{item.text}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-8 pt-5 border-t border-slate-100 text-xs text-slate-400">
          For detailed city-level analysis, navigation to the <span className="font-semibold text-slate-500">City Deep-Dive</span> section.
          For root cause analysis of drop-offs, see the <span className="font-semibold text-slate-500">Drop-off Analysis</span> section.
        </div>
      </div>

    </div>
  );
}
