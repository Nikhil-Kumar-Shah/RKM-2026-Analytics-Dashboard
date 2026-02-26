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
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium">
          <span className="bg-red-50 text-red-600 border border-red-100 px-2.5 py-0.5 rounded-full font-semibold">Problem Diagnosis</span>
          <span>·</span>
          <span>Where Participants Are Lost</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Drop-off &amp; Conversion Analysis</h1>
        <p className="text-slate-500 max-w-4xl text-base leading-relaxed">
          This section functions as a diagnostic layer of the report. It zooms into the gap between
          registration and attendance to identify <em>where</em> participants are lost and
          <em>which cities</em> contribute most to the overall drop-off problem. Every registered
          participant who did not attend represents an organisational cost and a missed opportunity
          for community building. Understanding the shape and distribution of this attrition is the
          first step toward reducing it.
        </p>
      </div>

      {/* Chart 1: Overall Funnel — full width */}
      <div className="rounded-2xl bg-red-50 border border-red-100 px-6 py-4">
        <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-1">Purpose of this section</p>
        <p className="text-slate-600 text-sm leading-relaxed max-w-4xl">
          This page identifies where the largest drop-offs occur after registration, isolating
          cities with high no-show rates. The charts below quantify the problem so it can be
          acted on specifically rather than addressed by blanket policy.
        </p>
      </div>
      <Card className="border-slate-100">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Overall Funnel — Registered → Attended</CardTitle>
        </CardHeader>
        <CardContent>
          <FunnelChart registered={metrics.totalRegistrations} attended={metrics.totalAttended} />
          <p className="text-sm text-slate-500 mt-4 leading-relaxed">
            The funnel communicates the scale of the conversion problem in the most direct terms.
            Of{" "}
            <strong>{metrics.totalRegistrations.toLocaleString()}</strong> registered participants,{" "}
            <strong>{metrics.totalAttended.toLocaleString()}</strong> attended — a no-show rate of{" "}
            <strong>{noShowPct}%</strong>, representing{" "}
            <strong>{noShowTotal.toLocaleString()}</strong> absent participants. This is not
            an edge case — it represents a structural gap between participant intent and
            participant follow-through that requires deliberate operational design to close.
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
              This ranking helps prioritise cities that need focused interventions, separating
              high-performing cities from underperforming ones. Cities near the bottom of this
              chart should be the first targets for operational review before the next event.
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
        <div className="flex items-center gap-2 mb-4">
          <span className="w-1 h-6 rounded-full bg-red-400 shrink-0" />
          <h3 className="text-base font-bold text-slate-900">Diagnostic Conclusion</h3>
        </div>
        <p className="text-slate-600 text-sm leading-relaxed max-w-4xl">
          The data is unambiguous: participant drop-off is <strong>not uniformly distributed</strong>
          across cities. A small number of cities contribute disproportionately to total no-shows,
          while a few demonstrate that high conversion is achievable under the same national event
          framework. This is critical evidence that the issue is not with national event design,
          but with <strong>city-level execution quality</strong>.
        </p>
        <p className="text-slate-600 text-sm leading-relaxed max-w-4xl mt-3">
          <strong>{metrics.worstCity?.city}</strong> has the highest no-show rate at{" "}
          <strong>{metrics.worstCity?.noShowRate.toFixed(1)}%</strong>, while{" "}
          {metrics.bestCity ? (
            <><strong>{metrics.bestCity.city}</strong> demonstrates what strong execution looks like at <strong>{metrics.bestCity.attendanceRate.toFixed(1)}%</strong> attendance.</>
          ) : (
            <>No city data available for best-city example.</>
          )}
          The spread between them — <strong>{(metrics.bestCity && metrics.worstCity) ?
            (metrics.bestCity.attendanceRate - metrics.worstCity.attendanceRate).toFixed(1) :
            "—"} percentage points</strong> —
          is fully recoverable through operational improvements. Targeted, city-specific
          retention strategies are significantly more likely to succeed than any generalised
          national-level intervention.
        </p>
        <div className="mt-5 pt-5 border-t border-slate-100 text-xs text-slate-400">
          Recommended next step: see the <span className="font-semibold text-slate-500">Recommendations</span> section for specific, data-backed interventions for priority cities.
        </div>
      </div>

    </div>
  );
}
