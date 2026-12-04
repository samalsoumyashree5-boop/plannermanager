"use client";

import React from "react";
import {
  Activity,
  ArrowRight,
  Clock,
  Coffee,
  FlaskConical,
  MapPin,
  Radio,
  RotateCcw,
} from "lucide-react";
import { getSubjectMeta } from "@/lib/subjects";
import {
  DAYS_ORDER,
  LiveStatus,
  formatCountdown,
} from "@/lib/timetable-utils";
import { DayName, PeriodDef } from "@/types/timetable";

interface LiveStatusHeroProps {
  now: Date | null;
  liveStatus: LiveStatus;
  periods: PeriodDef[];
  simulatedDay: DayName | null;
  simulatedHour: number | null;
  onChangeSimulation: (day: DayName | null, hour: number | null) => void;
  coreSectionId: string;
  electiveSectionId: string;
}

export function LiveStatusHero({
  now,
  liveStatus,
  periods,
  simulatedDay,
  simulatedHour,
  onChangeSimulation,
  coreSectionId,
  electiveSectionId,
}: LiveStatusHeroProps) {
  const isSimulating = simulatedDay !== null || simulatedHour !== null;

  const formattedTime = now
    ? now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      })
    : "--:--:--";

  const formattedDate = now
    ? now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      })
    : "Syncing live clock...";

  const currentItem = liveStatus.currentBlock?.items.find(
    (i) => !i.entry.cancelled
  );
  const currentMeta = currentItem
    ? getSubjectMeta(currentItem.entry.subject, currentItem.entry.type === "lab")
    : null;

  const currentStartP = liveStatus.currentBlock
    ? periods.find((p) => p.id === liveStatus.currentBlock!.startPeriod)
    : null;
  const currentEndP = liveStatus.currentBlock
    ? periods.find((p) => p.id === liveStatus.currentBlock!.endPeriod)
    : null;

  const nextItem = liveStatus.nextBlock?.items.find((i) => !i.entry.cancelled);
  const nextMeta = nextItem
    ? getSubjectMeta(nextItem.entry.subject, nextItem.entry.type === "lab")
    : null;
  const nextStartP = liveStatus.nextBlock
    ? periods.find((p) => p.id === liveStatus.nextBlock!.startPeriod)
    : null;
  const nextEndP = liveStatus.nextBlock
    ? periods.find((p) => p.id === liveStatus.nextBlock!.endPeriod)
    : null;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-pink-200/80 dark:border-pink-300/[0.12] bg-white/85 dark:bg-[#1b0c19]/75 backdrop-blur-xl shadow-sm shadow-pink-500/5">
      {/* Subtle top ambient gradient line */}
      <div className="h-[2.5px] w-full bg-gradient-to-r from-pink-400 via-rose-500 to-fuchsia-500 opacity-90" />

      <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Live Clock + Simulation Bar */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-3 rounded-xl bg-pink-50/70 dark:bg-white/[0.03] border border-pink-200/70 dark:border-pink-300/[0.08] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-pink-600 dark:text-pink-300">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              {isSimulating ? "Preview Mode" : "Live Tracker"}
            </span>
            <span className="text-[11px] font-mono text-rose-500 dark:text-pink-300/80">
              {coreSectionId}
              {electiveSectionId ? ` + ${electiveSectionId}` : ""}
            </span>
          </div>

          <div>
            <div
              suppressHydrationWarning
              className="text-2xl sm:text-3xl font-mono font-semibold tracking-tight text-rose-950 dark:text-pink-50 tabular-nums"
            >
              {formattedTime}
            </div>
            <div className="text-xs text-rose-600/80 dark:text-pink-200/70 mt-0.5 flex items-center gap-2">
              <span suppressHydrationWarning>
                {simulatedDay ? `${simulatedDay} (Simulated)` : formattedDate}
              </span>
              {liveStatus.currentPeriod && (
                <span
                  suppressHydrationWarning
                  className="inline-flex items-center rounded-md bg-pink-500/15 border border-pink-500/30 px-1.5 py-0.5 font-mono text-[10px] font-medium text-pink-600 dark:text-pink-300"
                >
                  {liveStatus.currentPeriod.label}
                </span>
              )}
            </div>
          </div>

          {/* Quick Time Simulator */}
          <div className="flex items-center gap-1.5 pt-2 border-t border-pink-200/70 dark:border-pink-300/[0.08]">
            <select
              aria-label="Simulate Day"
              value={simulatedDay ?? ""}
              onChange={(e) =>
                onChangeSimulation(
                  (e.target.value as DayName) || null,
                  simulatedHour
                )
              }
              className="flex-1 min-w-0 rounded-lg border border-pink-200 dark:border-pink-300/[0.12] bg-white dark:bg-[#220e1f] px-2 py-1 text-[11px] text-rose-900 dark:text-pink-100 focus:outline-none focus:ring-1 focus:ring-pink-500"
            >
              <option value="">Today (Live)</option>
              {DAYS_ORDER.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              aria-label="Simulate Period Hour"
              value={simulatedHour !== null ? String(simulatedHour) : ""}
              onChange={(e) =>
                onChangeSimulation(
                  simulatedDay,
                  e.target.value === "" ? null : Number(e.target.value)
                )
              }
              className="flex-1 min-w-0 rounded-lg border border-pink-200 dark:border-pink-300/[0.12] bg-white dark:bg-[#220e1f] px-2 py-1 text-[11px] text-rose-900 dark:text-pink-100 focus:outline-none focus:ring-1 focus:ring-pink-500"
            >
              <option value="">Real Time</option>
              {periods.map((p) => {
                const h = Number(p.start.split(":")[0]);
                return (
                  <option key={p.id} value={h}>
                    {p.label} ({p.start})
                  </option>
                );
              })}
            </select>
            {isSimulating && (
              <button
                onClick={() => onChangeSimulation(null, null)}
                title="Reset to Live Time"
                className="p-1.5 rounded-lg border border-pink-200 dark:border-pink-300/[0.12] hover:bg-pink-100 dark:hover:bg-pink-500/15 text-rose-600 dark:text-pink-200 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Center: Happening Now */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-3 rounded-xl bg-pink-50/70 dark:bg-white/[0.03] border border-pink-200/70 dark:border-pink-300/[0.08] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-500 dark:text-pink-300/80">
              <Activity className="w-3.5 h-3.5 text-pink-500" />
              Happening Now
            </span>
            {liveStatus.currentBlock && currentStartP && currentEndP && (
              <span className="font-mono text-[11px] text-rose-500 dark:text-pink-300/75">
                {currentStartP.label}
                {liveStatus.currentBlock.span > 1
                  ? `–${currentEndP.label}`
                  : ""}{" "}
                · {formatCountdown(liveStatus.secondsRemainingInCurrent)} left
              </span>
            )}
          </div>

          {currentItem && currentMeta ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${currentMeta.accentBg} ${currentMeta.accentBorder} ${currentMeta.accentText}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${currentMeta.dotColor}`}
                      />
                      {currentItem.entry.subject}
                    </span>
                    {currentItem.entry.type === "lab" && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <FlaskConical className="w-3 h-3" />
                        Lab ({liveStatus.currentBlock?.span}h)
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-rose-950 dark:text-pink-50 mt-1.5 truncate">
                    {currentMeta.name}
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-rose-600/80 dark:text-pink-200/70">
                    {currentItem.entry.room && (
                      <span className="inline-flex items-center gap-1 font-mono">
                        <MapPin className="w-3 h-3 text-rose-400" />
                        {currentItem.entry.room}
                      </span>
                    )}
                    {currentStartP && currentEndP && (
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {currentStartP.display.split("-")[0].trim()} –{" "}
                        {currentEndP.display.split("-")[1].trim()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full bg-pink-200/80 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-400 transition-all duration-500"
                    style={{ width: `${liveStatus.currentProgressPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>{Math.round(liveStatus.currentProgressPct)}% elapsed</span>
                  <span>
                    {liveStatus.currentBlock?.hasClash
                      ? "⚠ Clash detected"
                      : `Sec ${currentItem.sectionId}`}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col justify-center py-2">
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 font-medium text-sm">
                <Coffee className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  {!liveStatus.day
                    ? "Weekend — No scheduled classes"
                    : liveStatus.currentPeriod
                      ? `Free Period (${liveStatus.currentPeriod.label})`
                      : "Outside class hours (8 AM – 6 PM)"}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {liveStatus.day
                  ? `${liveStatus.todayBlocks.length} class block${liveStatus.todayBlocks.length === 1 ? "" : "s"} scheduled on ${liveStatus.day}.`
                  : "Use the preview selector on the left to inspect any weekday live."}
              </p>
            </div>
          )}
        </div>

        {/* Right: Up Next */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-3 rounded-xl bg-pink-50/70 dark:bg-white/[0.03] border border-pink-200/70 dark:border-pink-300/[0.08] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-500 dark:text-pink-300/80">
              <ArrowRight className="w-3.5 h-3.5 text-fuchsia-500" />
              Up Next Today
            </span>
            {liveStatus.nextBlock && (
              <span className="inline-flex items-center rounded-full bg-pink-500/15 border border-pink-500/30 px-2 py-0.5 font-mono text-[10px] font-medium text-pink-700 dark:text-pink-200">
                in {formatCountdown(liveStatus.secondsUntilNext)}
              </span>
            )}
          </div>

          {nextItem && nextMeta ? (
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${nextMeta.accentBg} ${nextMeta.accentBorder} ${nextMeta.accentText}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${nextMeta.dotColor}`}
                  />
                  {nextItem.entry.subject}
                </span>
                {nextItem.entry.type === "lab" && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <FlaskConical className="w-3 h-3" />
                    {liveStatus.nextBlock?.span}h Lab
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-rose-950 dark:text-pink-50 mt-1.5 truncate">
                {nextMeta.name}
              </p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-rose-600/80 dark:text-pink-200/70">
                {nextItem.entry.room && (
                  <span className="inline-flex items-center gap-1 font-mono">
                    <MapPin className="w-3 h-3 text-rose-400" />
                    {nextItem.entry.room}
                  </span>
                )}
                {nextStartP && nextEndP && (
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    {nextStartP.label}
                    {liveStatus.nextBlock!.span > 1 ? `–${nextEndP.label}` : ""} ·{" "}
                    {nextStartP.display.split("-")[0].trim()}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center">
              <p className="text-sm font-medium text-rose-900 dark:text-pink-100">
                {liveStatus.day
                  ? "No more classes remaining today"
                  : "Select a weekday to preview"}
              </p>
              <p className="text-xs text-rose-500/80 dark:text-pink-200/65 mt-1">
                {liveStatus.day
                  ? "All scheduled periods for today have started or completed."
                  : "Monday–Friday timetables are active in Week Matrix & Day Timeline."}
              </p>
            </div>
          )}

          {/* Quick Day Pills Summary */}
          <div className="flex items-center justify-between pt-2 border-t border-pink-200/70 dark:border-pink-300/[0.08] text-[11px] text-rose-500/80 dark:text-pink-200/65">
            <span>
              Today&apos;s load:{" "}
              <strong className="text-rose-900 dark:text-pink-100">
                {liveStatus.todayBlocks.reduce((acc, b) => acc + b.span, 0)} hrs
              </strong>
            </span>
            <span>
              {liveStatus.todayBlocks.length} session
              {liveStatus.todayBlocks.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
