// © 2026 Nikhil Kumar Shah. All rights reserved.
// RKM 2026 Analytics Dashboard — Recommendations Page
// Authored by: Nikhil Kumar Shah | Sportify Society, IIT Madras BS

"use client"

import React from "react";
import { useData } from "@/lib/use-data";
import { Bell, Search, Star, BarChart2, Lightbulb, QrCode } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const PRIORITY_STYLES: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-amber-100 text-amber-700 border-amber-200",
  Medium:   "bg-indigo-100 text-indigo-700 border-indigo-200",
  Low:      "bg-slate-100 text-slate-600 border-slate-200",
};

const BORDER_STYLES: Record<string, string> = {
  Critical: "border-l-red-400",
  High:     "border-l-amber-400",
  Medium:   "border-l-indigo-400",
  Low:      "border-l-slate-300",
};

interface Rec {
  priority: string;
  Icon: React.ElementType;
  title: string;
  explanation: string;
  dataBasis: string;
}

export default function Recommendations() {
  const { metrics, isLoading } = useData();

  if (isLoading || !metrics) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-72" />
        {Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-40 rounded-2xl" />)}
      </div>
    );
  }

  const worst = metrics.worstCity?.city ?? "the lowest-performing city";
  const best  = metrics.bestCity?.city  ?? "the top-performing city";
  const worstRate = metrics.worstCity?.attendanceRate.toFixed(1) ?? "—";
  const bestRate  = metrics.bestCity?.attendanceRate.toFixed(1) ?? "—";
  const overall   = metrics.overallAttendanceRate.toFixed(1);

  const recs: Rec[] = [
    {
      priority: "Critical",
      Icon: Bell,
      title: "Strengthen Reminder and Follow-up Communication",
      explanation:
        `Cities with higher no-show rates should receive more structured reminder campaigns, including multiple reminders closer to the event date. Push notifications, WhatsApp messages, and email sequences should be deployed at least 72 hours, 24 hours, and 2 hours before the event.`,
      dataBasis:
        `Several cities show no-show rates significantly above the overall average of ${overall}%, indicating a clear gap between intent and actual participation.`,
    },
    {
      priority: "High",
      Icon: Search,
      title: `Investigate Low-Performing Cities`,
      explanation:
        `Conduct a focused review of logistics, venue accessibility, event timing, and local promotion strategies in the lowest-performing cities. Surveys and direct outreach to registered no-shows can provide actionable qualitative insights.`,
      dataBasis:
        `City-wise comparisons reveal attendance gaps in specific locations, particularly ${worst} (${worstRate}% attendance), relative to the overall average.`,
    },
    {
      priority: "High",
      Icon: Star,
      title: `Replicate Best Practices from High-Performing Cities`,
      explanation:
        `Operational and engagement strategies from top-performing cities should be documented in a replication playbook and applied systematically to other locations. Include volunteer mobilisation tactics, venue setup, and pre-event communication cadences.`,
      dataBasis:
        `${best} achieved an attendance rate of ${bestRate}%, demonstrating that significantly better outcomes are achievable with the right approach.`,
    },
    {
      priority: "Medium",
      Icon: BarChart2,
      title: "Track Conversion Rate as a Core KPI Going Forward",
      explanation:
        `Make the attendance conversion rate a primary performance metric for every future event. Establish city-level targets, review them after each event cycle, and tie operational accountability to this metric.`,
      dataBasis:
        `The current analysis shows a wide variation in conversion across cities — from ${worstRate}% to ${bestRate}% — making it a powerful indicator of execution quality and a leading predictor of event success.`,
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* Title */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium">
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded-full font-semibold">Action Plan</span>
          <span>·</span>
          <span>Data-Backed Interventions</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Actionable Recommendations</h1>
        <div className="rounded-2xl bg-emerald-50 border border-emerald-100 px-6 py-4 max-w-4xl">
          <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">Actionable Insight Summary</p>
          <p className="text-slate-700 text-sm leading-relaxed">
            Based on attendance rates and no-show patterns, the recommendations below highlight
            steps that can be taken to improve conversion effectiveness and participant engagement
            in future RKM editions. Each recommendation is grounded in a specific data finding
            from this report.
          </p>
        </div>
        <p className="text-slate-500 max-w-4xl text-base leading-relaxed">
          The following recommendations are derived directly from patterns identified in the
          registration, attendance, and drop-off data. Each is prioritised by its potential
          impact on overall attendance conversion. This section is intended to bridge the
          analytical findings in this report with concrete, implementable decisions for
          the Sportify Society operations team.
        </p>
      </div>

      {/* Recommendation Cards */}
      <div className="space-y-5">
        {recs.map((rec, i) => (
          <div key={i} className={`bg-white border border-slate-200 border-l-4 ${BORDER_STYLES[rec.priority]} rounded-2xl shadow-sm p-7 space-y-4`}>

            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 shrink-0">
                <rec.Icon className="w-5 h-5 text-slate-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${PRIORITY_STYLES[rec.priority]}`}>
                    {rec.priority}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Recommendation {i + 1}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 leading-snug">{rec.title}</h3>
              </div>
            </div>

            {/* Body */}
            <div className="ml-14 space-y-3">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Explanation</p>
                <p className="text-slate-600 text-sm leading-relaxed">{rec.explanation}</p>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Data Basis</p>
                <p className="text-slate-500 text-xs leading-relaxed">{rec.dataBasis}</p>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* ── Next Steps Checklist ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-1 h-6 rounded-full bg-emerald-500 shrink-0" />
          <h3 className="text-base font-bold text-slate-900">Immediate Next Steps</h3>
        </div>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed max-w-3xl">
          Before the next event cycle, the following actions should be assigned, owned, and
          completed by the Sportify Society operations team:
        </p>
        <ul className="space-y-3">
          {[
            { done: false, action: `Assign a dedicated operations owner for ${worst} to lead a local attendance review and improvement plan.` },
            { done: false, action: `Document the execution playbook from ${best} and circulate to all city leads.` },
            { done: false, action: "Implement a 3-touch reminder sequence (72h / 24h / 2h) for all registrants." },
            { done: false, action: "Add attendance rate as a tracked KPI in the post-event review template." },
            { done: false, action: "Launch a short post-event survey targeting no-shows to capture drop-off reasons." },
            { done: false, action: "Pilot QR-based check-in at 2 high-risk cities for accurate real-time attendance data." },
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="w-4 h-4 rounded border-2 border-slate-300 shrink-0 mt-0.5" />
              <p className="text-slate-600 text-sm leading-relaxed">{item.action}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-400 italic">
          This report was prepared by Nikhil Kumar Shah for Sportify Society, IIT Madras BS · RKM 2026 · February 2026
        </div>
      </div>

    </div>
  );
}
