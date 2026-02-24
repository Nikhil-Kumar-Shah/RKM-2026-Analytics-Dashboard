// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — Overall Analysis Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React from "react";
import { useData } from "@/lib/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FunnelChart, RegistrationVsAttendanceChart, NoShowRateChart,
  DomainComparisonChart, DomainAttendanceRateChart, HouseBarChart,
} from "@/components/charts";
import { Skeleton } from "@/components/ui/skeleton";

export default function OverallAnalysis() {
  const { metrics, isLoading } = useData();

  if (isLoading || !metrics) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-72" />
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-64 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium">
          <span className="bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded-full font-semibold">Section 1 of 4</span>
          <span>·</span>
          <span>Quantitative Performance Analysis</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Overall Participation Performance
        </h1>
        <p className="text-slate-500 max-w-4xl text-base leading-relaxed">
          This section provides a deep quantitative assessment of how effectively participant interest
          — captured through registration — converted into actual attendance at RKM 2026 events.
          The analysis covers the aggregate funnel, city-level breakdown, house affiliation trends,
          and programme cohort comparisons. Together, these charts reveal both the scale of participation
          and the structural gaps that need to be addressed.
        </p>
      </div>

      {/* Funnel — full width */}
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-800">1. Registration to Attendance Funnel</h2>
      </div>
      <div className="rounded-2xl bg-slate-50 border border-slate-200 px-6 py-4">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Why this matters</p>
        <p className="text-slate-600 text-sm leading-relaxed max-w-4xl">
          This section explores where participants drop off after registration. Comparing cities
          here helps identify strong engagement areas and areas needing improvement. Every
          percentage point of drop-off is a real participant who registered but did not attend.
        </p>
      </div>
      <Card className="border-slate-100">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Registration to Attendance Funnel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FunnelChart
            registered={metrics.totalRegistrations}
            attended={metrics.totalAttended}
          />
          <p className="text-sm text-slate-500 mt-4 leading-relaxed">
            The funnel view shows overall conversion from registration to attendance, revealing
            the scale of drop-offs. The reduction visible here is not simply a logistical issue
            — it reflects a combination of communication gaps, scheduling conflicts, and varying
            levels of local operational execution. Closing this gap is the single most impactful
            lever for improving future event outcomes.
          </p>
        </CardContent>
      </Card>

      {/* Reg vs Att + No-show Rate */}
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-800">2. City-Level Participation Breakdown</h2>
        <p className="text-slate-500 text-sm max-w-3xl leading-relaxed">
          These charts disaggregate the aggregate funnel into city-level performance, revealing
          where conversion is strong and where significant no-show volumes are concentrated.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Registered vs Attended by City
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RegistrationVsAttendanceChart data={metrics.cityStats} />
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              Cities where the two bars are close together indicate efficient conversion — participants
              who registered largely showed up. Wide gaps signal systemic issues that are specific
              to that city’s execution, not broadly representative of national demand.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="text-base font-semibold">No-show Rate by City</CardTitle>
          </CardHeader>
          <CardContent>
            <NoShowRateChart data={metrics.cityStats} />
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              This chart ranks cities by their no-show rates, indicating where follow-up
              improvements could have the most impact. High no-show rates in specific cities
              represent concentrated operational risk — each percentage point is a participant
              who engaged enough to register but did not receive sufficient follow-through to attend.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* House Analysis */}
      <div className="space-y-2 pt-2">
        <h2 className="text-xl font-bold text-slate-800">3. House Affiliation Analysis</h2>
        <p className="text-slate-500 max-w-4xl text-sm leading-relaxed">
          Breaking participation down by IITM BS House affiliation reveals whether certain cohorts
          drive disproportionate registration volume and whether that translates into proportional
          attendance. Houses with strong registration but weak attendance suggest a leadership or
          engagement gap within the house community.
        </p>
      </div>

      <Card className="border-slate-100">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Registrations vs Attendance by House</CardTitle>
        </CardHeader>
        <CardContent>
          <HouseBarChart data={metrics.houseStats as any[]} />
          <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              Houses with near-equal bars demonstrate strong community engagement — their
              registration intent is matched by actual attendance discipline. Houses with
              large registration-to-attendance gaps may benefit from house-level accountability
              systems, such as house captains who track and remind registered members.
          </p>
        </CardContent>
      </Card>

      {/* Email Domain Analysis heading */}
      <div className="space-y-2 pt-2">
        <h2 className="text-xl font-bold text-slate-800">
          4. Programme Cohort Analysis
        </h2>
        <p className="text-slate-500 max-w-4xl text-sm leading-relaxed">
          Comparing the two primary student programme cohorts — Data Science and Electronic Systems —
          reveals whether participation patterns differ between them. This is useful for tailoring
          outreach messaging and understanding which cohort demonstrates stronger event affinity.
          Cohort-specific differences in attendance rate may reflect differences in curriculum
          intensity, awareness levels, or access to event communications.{" "}
          <span className="font-semibold text-indigo-700">DS Programme</span>{" "}
          (<code className="bg-slate-100 px-1 rounded text-xs">ds.study.iitm.ac.in</code>) and
          the{" "}
          <span className="font-semibold text-emerald-700">ES Programme</span>{" "}
          (<code className="bg-slate-100 px-1 rounded text-xs">es.study.iitm.ac.in</code>).
        </p>
      </div>

      {/* Domain stat pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {(metrics.domainStats as any[]).map((d: any) => (
          <div
            key={d.domain}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                {d.label}
              </p>
              <p className="text-2xl font-bold text-slate-900 mt-0.5">
                {d.registered.toLocaleString()}{" "}
                <span className="text-sm font-normal text-slate-400">registered</span>
              </p>
              <p className="text-sm text-slate-500 mt-0.5">
                {d.attended.toLocaleString()} attended &middot;{" "}
                <span className="font-semibold text-slate-700">
                  {d.attendanceRate.toFixed(1)}%
                </span>{" "}
                rate
              </p>
            </div>
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-black shrink-0 ${
                d.domain === "ds.study.iitm.ac.in"
                  ? "bg-indigo-500"
                  : d.domain === "es.study.iitm.ac.in"
                  ? "bg-emerald-500"
                  : "bg-slate-400"
              }`}
            >
              {d.label.charAt(0)}
            </div>
          </div>
        ))}
      </div>

      {/* Domain charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Registrations vs Attendance by Programme
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DomainComparisonChart data={metrics.domainStats as any[]} />
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              This chart compares the absolute count of registered and attending participants
              from each email domain. The gap between bars indicates the no-show volume per cohort.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Attendance Rate by Programme
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DomainAttendanceRateChart data={metrics.domainStats as any[]} />
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              The attendance conversion rate of each programme reveals which cohort shows higher
              engagement — useful for targeted outreach planning in future events.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Narrative Summary ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-1 h-6 rounded-full bg-slate-400 shrink-0" />
          <h3 className="text-base font-bold text-slate-900">Analysis Summary</h3>
        </div>
        <p className="text-slate-600 text-sm leading-relaxed max-w-4xl">
          The funnel and city comparison charts together confirm that while RKM 2026 achieved strong
          registration numbers — demonstrating healthy participant intent — the conversion to physical
          attendance was uneven. Some cities executed exceptionally well; others experienced
          participation drop-offs that are not explained by registration volume alone. The house
          and cohort analysis adds granularity: certain communities and programme cohorts drove
          outsized registrations, and their attendance discipline varied meaningfully. These patterns
          suggest that the national-level event design is sound, but city-level and community-level
          execution quality is the primary variable determining outcomes.
        </p>
        <p className="text-slate-500 text-sm leading-relaxed max-w-4xl mt-3">
          The next sections — City Deep-Dive and Drop-off Analysis — examine these variations in
          greater detail and identify specific cities and segments that require prioritised attention.
        </p>
      </div>
    </div>
  );
}