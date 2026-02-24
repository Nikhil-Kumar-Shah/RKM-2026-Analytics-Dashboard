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
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Overall Participation Performance
        </h1>
        <p className="text-slate-500 max-w-4xl text-base leading-relaxed">
          This section evaluates the overall effectiveness of participant conversion from
          registration to actual attendance across all cities.
        </p>
      </div>

      {/* Funnel — full width */}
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
            The funnel illustrates the overall drop-off from registration to actual attendance.
            While a strong volume of registrations was achieved, a noticeable reduction is
            observed at the attendance stage, indicating a significant no-show segment.
          </p>
        </CardContent>
      </Card>

      {/* Reg vs Att + No-show Rate */}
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
              Some cities maintain a relatively small gap between registrations and attendance,
              while others experience substantial drop-offs, pointing to uneven performance
              across locations.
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
              Cities with higher no-show rates represent operational risk areas where engagement
              strategies or event logistics may need to be improved.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* House Analysis */}
      <div className="space-y-2 pt-2">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">House Affiliation Analysis</h2>
        <p className="text-slate-500 max-w-4xl text-sm leading-relaxed">
          Participation breakdown by IITM BS House across all cities &mdash; showing which houses
          drove the most registrations and who converted best to attendance.
        </p>
      </div>

      <Card className="border-slate-100">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Registrations vs Attendance by House</CardTitle>
        </CardHeader>
        <CardContent>
          <HouseBarChart data={metrics.houseStats as any[]} />
          <p className="text-sm text-slate-500 mt-4 leading-relaxed">
            Houses are ranked by total registrations. The gap between the two bars indicates no-show
            volume per house, while houses where bars are nearly equal demonstrate the strongest
            attendance discipline.
          </p>
        </CardContent>
      </Card>

      {/* Email Domain Analysis heading */}
      <div className="space-y-2 pt-2">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Email Domain Analysis
        </h2>
        <p className="text-slate-500 max-w-4xl text-sm leading-relaxed">
          Comparison of participation between the two IITM student programme cohorts &mdash; the{" "}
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
              engagement &mdash; useful for targeted outreach planning in future events.
            </p>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
