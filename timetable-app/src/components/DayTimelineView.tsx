"use client";

import React, { useMemo } from "react";
import {
  AlertTriangle,
  Clock,
  Coffee,
  FlaskConical,
  MapPin,
  Pencil,
  Plus,
  StickyNote,
} from "lucide-react";
import { getSubjectMeta } from "@/lib/subjects";
import {
  DAYS_ORDER,
  LiveStatus,
  getMergedDayPeriods,
  groupConsecutivePeriods,
} from "@/lib/timetable-utils";
import {
  DayName,
  MergedSpanBlock,
  PeriodDef,
  SectionTimetable,
} from "@/types/timetable";

interface DayTimelineViewProps {
  selectedDay: DayName;
  onSelectDay: (day: DayName) => void;
  periods: PeriodDef[];
  coreSection: SectionTimetable | null;
  electiveSection: SectionTimetable | null;
  liveStatus: LiveStatus;
  showP10: boolean;
  onEditCell: (day: DayName, block: MergedSpanBlock) => void;
}

export function DayTimelineView({
  selectedDay,
  onSelectDay,
  periods,
  coreSection,
  electiveSection,
  liveStatus,
  showP10,
  onEditCell,
}: DayTimelineViewProps) {
  const visiblePeriods = useMemo(
    () => (showP10 ? periods : periods.filter((p) => p.id <= 9)),
    [periods, showP10]
  );

  const dayStats = useMemo(() => {
    return DAYS_ORDER.map((d) => {
      const cells = getMergedDayPeriods(
        d,
        visiblePeriods,
        coreSection,
        electiveSection
      );
      const hrs = cells.filter((c) =>
        c.items.some((i) => !i.entry.cancelled)
      ).length;
      return { day: d, hrs };
    });
  }, [visiblePeriods, coreSection, electiveSection]);

  const blocks = useMemo(() => {
    const cells = getMergedDayPeriods(
      selectedDay,
      visiblePeriods,
      coreSection,
      electiveSection
    );
    return groupConsecutivePeriods(cells);
  }, [selectedDay, visiblePeriods, coreSection, electiveSection]);

  // Group consecutive empty slots into clean "Free Window" cards
  const timelineItems = useMemo(() => {
    const out: {
      kind: "class" | "free";
      startPeriod: number;
      endPeriod: number;
      span: number;
      block: MergedSpanBlock;
    }[] = [];

    for (const b of blocks) {
      if (b.items.length === 0) {
        const prev = out[out.length - 1];
        if (prev && prev.kind === "free") {
          prev.endPeriod = b.endPeriod;
          prev.span += b.span;
          prev.block = {
            ...prev.block,
            endPeriod: b.endPeriod,
            span: prev.span,
          };
        } else {
          out.push({
            kind: "free",
            startPeriod: b.startPeriod,
            endPeriod: b.endPeriod,
            span: b.span,
            block: b,
          });
        }
      } else {
        out.push({
          kind: "class",
          startPeriod: b.startPeriod,
          endPeriod: b.endPeriod,
          span: b.span,
          block: b,
        });
      }
    }
    return out;
  }, [blocks]);

  const isSelectedToday = liveStatus.day === selectedDay;

  return (
    <div className="space-y-4">
      {/* Day Selector Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {dayStats.map(({ day, hrs }) => {
          const active = day === selectedDay;
          const isToday = liveStatus.day === day;
          return (
            <button
              key={day}
              onClick={() => onSelectDay(day)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-500 shadow-md shadow-pink-500/25"
                  : "bg-white/85 dark:bg-[#1b0c19]/75 border-pink-200/80 dark:border-pink-300/[0.12] text-rose-800 dark:text-pink-100 hover:border-pink-400/50"
              }`}
            >
              <span>{day}</span>
              {isToday && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-pink-500/15 text-pink-600 dark:text-pink-200"
                  }`}
                >
                  Today
                </span>
              )}
              <span
                className={`font-mono text-[11px] ${
                  active ? "text-pink-100" : "text-rose-400"
                }`}
              >
                {hrs}h
              </span>
            </button>
          );
        })}
      </div>

      {/* Vertical Timeline */}
      <div className="rounded-2xl border border-pink-200/80 dark:border-pink-300/[0.12] bg-white/85 dark:bg-[#1b0c19]/75 backdrop-blur-xl p-4 sm:p-6 shadow-sm shadow-pink-500/5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-rose-950 dark:text-pink-50 flex items-center gap-2">
              {selectedDay} Schedule
              {isSelectedToday && (
                <span className="inline-flex items-center gap-1 rounded-full bg-pink-500/15 border border-pink-500/30 px-2 py-0.5 text-[11px] font-medium text-pink-600 dark:text-pink-200">
                  Live Today
                </span>
              )}
            </h2>
            <p className="text-xs text-rose-500/80 dark:text-pink-200/70 mt-0.5">
              Period-by-period timeline from 8:00 AM to{" "}
              {showP10 ? "6:00 PM" : "5:00 PM"}
            </p>
          </div>
        </div>

        <div className="relative space-y-3 before:absolute before:left-[68px] sm:before:left-[88px] before:top-3 before:bottom-3 before:w-px before:bg-pink-200 dark:before:bg-pink-300/[0.12]">
          {timelineItems.map((item) => {
            const startP = visiblePeriods.find((p) => p.id === item.startPeriod)!;
            const endP = visiblePeriods.find((p) => p.id === item.endPeriod)!;
            const startTime = startP.display.split("-")[0].trim();
            const endTime = endP.display.split("-")[1].trim();

            const isLiveNow =
              isSelectedToday &&
              liveStatus.currentPeriod &&
              liveStatus.currentPeriod.id >= item.startPeriod &&
              liveStatus.currentPeriod.id <= item.endPeriod;

            if (item.kind === "free") {
              return (
                <div
                  key={`free-${item.startPeriod}`}
                  className="relative flex items-stretch gap-3 sm:gap-5"
                >
                  <div className="w-[58px] sm:w-[76px] shrink-0 text-right pt-2.5">
                    <div className="font-mono text-[11px] font-medium text-rose-400">
                      {startTime}
                    </div>
                    <div className="font-mono text-[10px] text-rose-400/70">
                      {startP.label}
                      {item.span > 1 ? `–${endP.label}` : ""}
                    </div>
                  </div>

                  <div
                    className={`relative z-10 mt-3.5 w-2.5 h-2.5 rounded-full shrink-0 ring-4 ring-[#fff5f8] dark:ring-[#120811] ${
                      isLiveNow
                        ? "bg-pink-500 animate-pulse"
                        : "bg-pink-200 dark:bg-pink-900"
                    }`}
                  />

                  <button
                    onClick={() =>
                      onEditCell(selectedDay, {
                        ...item.block,
                        endPeriod: item.startPeriod,
                        span: 1,
                      })
                    }
                    className={`flex-1 flex items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-2.5 text-left transition-all cursor-pointer group ${
                      isLiveNow
                        ? "border-pink-400/60 bg-pink-500/[0.08]"
                        : "border-pink-200/80 dark:border-pink-300/[0.12] hover:border-pink-400/60 hover:bg-pink-500/[0.05]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 text-xs text-rose-600/80 dark:text-pink-200/70">
                      <Coffee className="w-3.5 h-3.5 text-pink-400" />
                      <span>
                        Free Window ({item.span} hr{item.span > 1 ? "s" : ""} ·{" "}
                        {startTime} – {endTime})
                      </span>
                    </div>
                    <span className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 text-[11px] font-medium text-pink-600 dark:text-pink-300 transition-opacity">
                      <Plus className="w-3.5 h-3.5" />
                      Add Class
                    </span>
                  </button>
                </div>
              );
            }

            const primary = item.block.items[0];
            const meta = getSubjectMeta(
              primary.entry.subject,
              primary.entry.type === "lab"
            );

            return (
              <div
                key={`class-${item.startPeriod}`}
                className="relative flex items-stretch gap-3 sm:gap-5"
              >
                <div className="w-[58px] sm:w-[76px] shrink-0 text-right pt-3">
                  <div className="font-mono text-xs font-semibold text-rose-900 dark:text-pink-100">
                    {startTime}
                  </div>
                  <div className="font-mono text-[10px] text-rose-400">
                    {startP.label}
                    {item.span > 1 ? `–${endP.label}` : ""}
                  </div>
                </div>

                <div
                  className={`relative z-10 mt-4 w-2.5 h-2.5 rounded-full shrink-0 ring-4 ring-[#fff5f8] dark:ring-[#120811] ${
                    isLiveNow ? "bg-pink-400 animate-ping" : meta.dotColor
                  }`}
                />

                <div
                  onClick={() => onEditCell(selectedDay, item.block)}
                  className={`flex-1 rounded-2xl border p-4 transition-all cursor-pointer group ${
                    item.block.hasClash
                      ? "bg-rose-500/15 border-rose-500/50"
                      : primary.entry.cancelled
                        ? "bg-pink-50/60 dark:bg-white/[0.02] border-pink-200 dark:border-white/[0.06] opacity-60"
                        : `${meta.accentBg} ${meta.accentBorder} hover:brightness-105`
                  } ${
                    isLiveNow
                      ? "ring-2 ring-pink-500 dark:ring-pink-400 shadow-lg"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-sm font-bold ${
                            primary.entry.cancelled
                              ? "line-through text-slate-400"
                              : meta.accentText
                          }`}
                        >
                          {primary.entry.subject}
                        </span>
                        <span className="text-sm font-medium text-rose-950 dark:text-pink-50">
                          {meta.name}
                        </span>
                        {primary.entry.type === "lab" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                            <FlaskConical className="w-3 h-3" />
                            Lab · {item.span} hrs
                          </span>
                        )}
                        {isLiveNow && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white px-2 py-0.5 text-[10px] font-bold uppercase">
                            Now · {Math.round(liveStatus.currentProgressPct)}%
                          </span>
                        )}
                        {item.block.hasClash && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 text-white px-2 py-0.5 text-[10px] font-bold uppercase">
                            <AlertTriangle className="w-3 h-3" />
                            Clash with{" "}
                            {item.block.items
                              .slice(1)
                              .map((x) => x.entry.subject)
                              .join(", ")}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 flex-wrap">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="w-3.5 h-3.5 opacity-70" />
                          {startTime} – {endTime}
                        </span>
                        {primary.entry.room && (
                          <span className="inline-flex items-center gap-1 font-mono">
                            <MapPin className="w-3.5 h-3.5 text-rose-400" />
                            {primary.entry.room}
                          </span>
                        )}
                        {primary.entry.instructor && (
                          <span className="text-slate-500 dark:text-slate-400">
                            Instructor: {primary.entry.instructor}
                          </span>
                        )}
                      </div>

                      {primary.entry.notes && (
                        <div className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-300 pt-1">
                          <StickyNote className="w-3.5 h-3.5" />
                          <span>{primary.entry.notes}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label="Edit period"
                      className="p-1.5 rounded-lg bg-white/70 dark:bg-black/30 text-slate-500 dark:text-slate-300 opacity-70 group-hover:opacity-100 transition-opacity"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
