// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — Drop-off Analysis Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React from "react";
import { useData } from "@/lib/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FunnelChart, NoShowRateChart, AttendanceRateLineChart } from "@/components/charts";
import { Skeleton } from "@/components/ui/skeleton";

export default function DropOffAnalysis() {
  const { metrics, isLoading } = useData();

  if (isLoading || !metrics) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-72" />
        {Array.from({length:3}).map((_,i)=><Skeleton key={i} className="h-64 rounded-2xl" />)}
      </div>
    );
  }

  const noShowTotal = metrics.totalRegistrations - metrics.totalAttended;
  const noShowPct   = (noShowTotal / metrics.totalRegistrations * 100).toFixed(1);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* Section Title */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Drop-off and Conversion Analysis</h1>
        <p className="text-slate-500 max-w-4xl text-base leading-relaxed">
          This section focuses on identifying where and how participant drop-offs occur across the registration-to-attendance journey.
        </p>
      </div>

      {/* Chart 1: Overall Funnel — full width */}
      <Card className="border-slate-100">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Overall Funnel — Registered → Attended</CardTitle>
        </CardHeader>
        <CardContent>
          <FunnelChart registered={metrics.totalRegistrations} attended={metrics.totalAttended} />
          <p className="text-sm text-slate-500 mt-4 leading-relaxed">
            The funnel emphasises the scale of participant drop-off and provides a high-level view of overall conversion efficiency. Of{" "}
            <strong>{metrics.totalRegistrations.toLocaleString()}</strong> registered participants,{" "}
            <strong>{metrics.totalAttended.toLocaleString()}</strong> attended — a no-show rate of <strong>{noShowPct}%</strong>.
          </p>
        </CardContent>
      </Card>

      {/* Charts 2 & 3 side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="text-base font-semibold">No-show Rate by City</CardTitle>
          </CardHeader>
          <CardContent>
            <NoShowRateChart data={metrics.cityStats} />
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              Cities with higher no-show rates should be prioritised for intervention, as they contribute disproportionately to overall drop-offs.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Cities Ranked by Attendance Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <AttendanceRateLineChart data={metrics.cityStats} />
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              This ranking clearly separates high-performing cities from underperforming ones, helping focus operational and engagement efforts.
            </p>
          </CardContent>
        </Card>

      </div>

      {/* City Risk Table */}
      <Card className="border-slate-100">
        <CardHeader className="border-b border-slate-100 pb-4">
          <CardTitle className="text-base font-semibold">City Risk Matrix</CardTitle>
          <p className="text-sm text-slate-500 mt-1">All cities ranked by no-show rate — highest risk first</p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {["City","Registered","Attended","No-shows","Att. Rate","No-show Rate","Risk"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {[...metrics.cityStats].sort((a: any, b: any) => b.noShowRate - a.noShowRate).map((cs: any) => {
                  const riskLabel = cs.noShowRate > 70 ? "🔴 Critical" : cs.noShowRate > 55 ? "🟠 High" : cs.noShowRate > 40 ? "🟡 Moderate" : "🟢 Low";
                  return (
                    <tr key={cs.city} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-800">{cs.city}</td>
                      <td className="px-4 py-3 text-slate-600">{cs.registered}</td>
                      <td className="px-4 py-3 text-slate-600">{cs.attended}</td>
                      <td className="px-4 py-3 text-slate-600">{cs.registered - cs.attended}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cs.attendanceRate >= 50 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                          {cs.attendanceRate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cs.noShowRate > 55 ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"}`}>
                          {cs.noShowRate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">{riskLabel}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Summary Text */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-3">Summary</h3>
        <p className="text-slate-600 text-sm leading-relaxed">
          Overall, the data shows that participant drop-off is not uniform across cities. A small number of cities contribute disproportionately to total no-shows, indicating that targeted, city-specific strategies are likely to be more effective than one-size-fits-all interventions.
          {" "}<strong>{metrics.worstCity?.city}</strong> has the highest no-show rate at{" "}
          <strong>{metrics.worstCity?.noShowRate.toFixed(1)}%</strong>, while{" "}
          <strong>{metrics.bestCity?.city}</strong> leads with an attendance rate of{" "}
          <strong>{metrics.bestCity?.attendanceRate.toFixed(1)}%</strong>.
        </p>
      </div>

    </div>
  );
}
