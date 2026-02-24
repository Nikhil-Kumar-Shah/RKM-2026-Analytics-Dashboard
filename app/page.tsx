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
      <div className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          RKM 2026 Registration &amp; Attendance Analysis
        </h1>
        <p className="text-slate-500 max-w-4xl text-base leading-relaxed">
          This report provides a consolidated analysis of registration and attendance data across multiple cities for the RKM 2026 program. The objective is to evaluate overall participation performance, identify city-wise variations, and highlight key areas for improvement.
        </p>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard label="Total Registrations"   value={metrics.totalRegistrations.toLocaleString()} colorCls="bg-slate-50 border-slate-200"   Icon={Users} />
        <StatCard label="Total Attended"         value={metrics.totalAttended.toLocaleString()}       colorCls="bg-indigo-50 border-indigo-100" Icon={UserCheck} />
        <StatCard label="Overall Attendance Rate" value={`${metrics.overallAttendanceRate.toFixed(1)}%`} colorCls="bg-emerald-50 border-emerald-100" Icon={TrendingUp} />
        <StatCard
          label="Best Performing City"
          value={metrics.bestCity?.city ?? "—"}
          sub={`${metrics.bestCity?.attendanceRate.toFixed(1)}%`}
          colorCls="bg-sky-50 border-sky-100" Icon={Trophy}
        />
        <StatCard
          label="Worst Performing City"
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
              This chart compares the total number of registered participants against those who actually attended across each city. The gap between registrations and attendance highlights the scale of drop-offs and city-wise performance differences.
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
              Attendance rate varies significantly across cities, indicating that local factors such as outreach effectiveness, logistics, or scheduling may be influencing participant turnout.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Key Findings ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 mb-5">Key Findings</h3>
        <ul className="space-y-4">
          {[
            {
              color: "bg-indigo-500",
              text: <>The overall attendance rate across all cities is <strong>{metrics.overallAttendanceRate.toFixed(1)}%</strong>, indicating that a significant portion of registered participants did not attend.</>,
            },
            {
              color: "bg-emerald-500",
              text: <><strong>{metrics.bestCity?.city}</strong> shows the highest conversion from registration to attendance, outperforming the overall average with a <strong>{metrics.bestCity?.attendanceRate.toFixed(1)}%</strong> attendance rate.</>,
            },
            {
              color: "bg-red-500",
              text: <><strong>{metrics.worstCity?.city}</strong> has the lowest attendance rate at <strong>{metrics.worstCity?.attendanceRate.toFixed(1)}%</strong>, suggesting potential operational or engagement issues.</>,
            },
            {
              color: "bg-amber-500",
              text: <>There is substantial variation in performance across cities, indicating opportunities for targeted, city-specific interventions.</>,
            },
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className={`w-2 h-2 rounded-full ${item.color} mt-1.5 shrink-0`} />
              <p className="text-slate-600 text-sm leading-relaxed">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}
