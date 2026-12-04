"use client";

import React, { useMemo } from "react";
import {
  AlertTriangle,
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

interface WeekGridViewProps {
  periods: PeriodDef[];
  coreSection: SectionTimetable | null;
  electiveSection: SectionTimetable | null;
  liveStatus: LiveStatus;
  showP10: boolean;
  onEditCell: (day: DayName, block: MergedSpanBlock) => void;
  onSelectDayFocus: (day: DayName) => void;
}

export function WeekGridView({
  periods,
  coreSection,
  electiveSection,
  liveStatus,
  showP10,
  onEditCell,
  onSelectDayFocus,
}: WeekGridViewProps) {
  const visiblePeriods = useMemo(
    () => (showP10 ? periods : periods.filter((p) => p.id <= 9)),
    [periods, showP10]
  );

  const dayRows = useMemo(() => {
    return DAYS_ORDER.map((day) => {
      const cells = getMergedDayPeriods(
        day,
        visiblePeriods,
        coreSection,
        electiveSection
      );
      const blocks = groupConsecutivePeriods(cells);
      const totalHrs = blocks
        .filter((b) => b.items.some((i) => !i.entry.cancelled))
        .reduce((acc, b) => acc + b.span, 0);
      return { day, blocks, totalHrs };
    });
  }, [visiblePeriods, coreSection, electiveSection]);

  const subjectSummary = useMemo(() => {
    const counts = new Map<string, { hours: number; isLab: boolean }>();
    for (const row of dayRows) {
      for (const b of row.blocks) {
        for (const item of b.items) {
          if (item.entry.cancelled) continue;
          const prev = counts.get(item.entry.subject) ?? {
            hours: 0,
            isLab: item.entry.type === "lab",
          };
          counts.set(item.entry.subject, {
            hours: prev.hours + b.span,
            isLab: prev.isLab || item.entry.type === "lab",
          });
        }
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1].hours - a[1].hours);
  }, [dayRows]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-pink-200/80 dark:border-pink-300/[0.12] bg-white/85 dark:bg-[#1b0c19]/75 backdrop-blur-xl shadow-sm shadow-pink-500/5 overflow-hidden">
        <div className="px-4 py-3 border-b border-pink-200/70 dark:border-pink-300/[0.08] flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-rose-950 dark:text-pink-50">
              Weekly Day × Period Matrix
            </h2>
            <span className="text-[11px] text-rose-400">
              · Click any slot to edit or add a class
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-rose-600/80 dark:text-pink-200/75">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-pink-500" />
              Live / Today
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FlaskConical className="w-3 h-3 text-emerald-500" />
              Lab Span
            </span>
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3 h-3 text-rose-500" />
              Clash
            </span>
          </div>
        </div>

        <div className="overflow-x-auto p-2 sm:p-3">
          <table className="w-full min-w-[980px] border-separate border-spacing-1.5 table-fixed">
            <thead>
              <tr>
                <th className="w-[116px] text-left px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                  Day
                </th>
                {visiblePeriods.map((p) => {
                  const isCurrentP = liveStatus.currentPeriod?.id === p.id;
                  const [startStr, endStr] = p.display.split("-").map((s) => s.trim());
                  return (
                    <th
                      key={p.id}
                      className={`px-2 py-2 rounded-xl text-center transition-colors ${
                        isCurrentP
                          ? "bg-pink-500/20 border border-pink-400/50 text-pink-700 dark:text-pink-200"
                          : "bg-pink-50/70 dark:bg-white/[0.03] border border-pink-200/60 dark:border-pink-300/[0.08] text-rose-700 dark:text-pink-200"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 text-xs font-semibold">
                        <span>{p.label}</span>
                        {isCurrentP && (
                          <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping" />
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-rose-400 dark:text-pink-300/70 mt-0.5 leading-tight">
                        {startStr.replace(" AM", "a").replace(" PM", "p")}–
                        {endStr.replace(" AM", "a").replace(" PM", "p")}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {dayRows.map(({ day, blocks, totalHrs }) => {
                const isToday = liveStatus.day === day;
                return (
                  <tr key={day}>
                    {/* Day Label Cell */}
                    <td
                      onClick={() => onSelectDayFocus(day)}
                      title={`Open ${day} Timeline`}
                      className={`px-3 py-2.5 rounded-xl border transition-all cursor-pointer align-middle ${
                        isToday
                          ? "bg-pink-500/15 border-pink-400/50 dark:bg-pink-500/15"
                          : "bg-pink-50/60 dark:bg-white/[0.03] border-pink-200/70 dark:border-pink-300/[0.08] hover:border-pink-400/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-xs font-semibold ${
                            isToday
                              ? "text-pink-700 dark:text-pink-200"
                              : "text-rose-950 dark:text-pink-50"
                          }`}
                        >
                          {day.slice(0, 3)}
                          <span className="hidden xl:inline">
                            {day.slice(3)}
                          </span>
                        </span>
                        {isToday && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-gradient-to-r from-pink-500 to-rose-500 text-white">
                            Now
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-rose-400 mt-0.5">
                        {totalHrs} hrs
                      </div>
                    </td>

                    {/* Period Cells */}
                    {blocks.map((block) => {
                      const isLiveCell =
                        isToday &&
                        liveStatus.currentPeriod &&
                        liveStatus.currentPeriod.id >= block.startPeriod &&
                        liveStatus.currentPeriod.id <= block.endPeriod;

                      if (block.items.length === 0) {
                        return (
                          <td
                            key={`${day}-${block.startPeriod}`}
                            colSpan={block.span}
                            onClick={() => onEditCell(day, block)}
                            className={`group h-[74px] rounded-xl border border-dashed transition-all cursor-pointer align-middle text-center ${
                              isLiveCell
                                ? "border-pink-400/60 bg-pink-500/[0.08]"
                                : "border-pink-200/80 dark:border-pink-300/[0.1] hover:border-pink-400/60 hover:bg-pink-500/[0.05]"
                            }`}
                          >
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center gap-1 text-[11px] font-medium text-pink-600 dark:text-pink-300">
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </div>
                          </td>
                        );
                      }

                      const primary = block.items[0];
                      const meta = getSubjectMeta(
                        primary.entry.subject,
                        primary.entry.type === "lab"
                      );

                      return (
                        <td
                          key={`${day}-${block.startPeriod}`}
                          colSpan={block.span}
                          onClick={() => onEditCell(day, block)}
                          className={`group relative h-[74px] rounded-xl border p-2 transition-all cursor-pointer align-top ${
                            block.hasClash
                              ? "bg-rose-500/15 border-rose-500/50 ring-1 ring-rose-500/30"
                              : primary.entry.cancelled
                                ? "bg-pink-50/60 dark:bg-white/[0.02] border-pink-200 dark:border-white/[0.06] opacity-55"
                                : `${meta.accentBg} ${meta.accentBorder} hover:brightness-105 shadow-sm ${meta.glowColor}`
                          } ${
                            isLiveCell
                              ? "ring-2 ring-pink-500 dark:ring-pink-400 shadow-md"
                              : ""
                          }`}
                        >
                          {/* Edit micro-icon on hover */}
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-1.5 right-1.5 p-1 rounded-md bg-white/80 dark:bg-black/40 text-slate-600 dark:text-slate-200">
                            <Pencil className="w-2.5 h-2.5" />
                          </span>

                          {block.hasClash ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-rose-600 dark:text-rose-300">
                                <AlertTriangle className="w-3 h-3" />
                                <span>Clash</span>
                              </div>
                              {block.items.map((item, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between gap-1 text-[11px] leading-tight"
                                >
                                  <span className="font-semibold text-slate-900 dark:text-white truncate">
                                    {item.entry.subject}
                                  </span>
                                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-300 truncate">
                                    {item.entry.room}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="h-full flex flex-col justify-between gap-1">
                              <div className="flex items-center justify-between gap-1 pr-4">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotColor}`}
                                  />
                                  <span
                                    className={`text-xs font-bold tracking-tight truncate ${
                                      primary.entry.cancelled
                                        ? "line-through text-slate-400"
                                        : meta.accentText
                                    }`}
                                  >
                                    {primary.entry.subject}
                                  </span>
                                  {primary.source === "elective" && (
                                    <span className="text-[9px] font-semibold uppercase px-1 py-0.2 rounded bg-white/60 dark:bg-black/30 text-slate-600 dark:text-slate-300">
                                      PE3
                                    </span>
                                  )}
                                  {primary.source === "custom" && (
                                    <span className="text-[9px] font-semibold uppercase px-1 py-0.2 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300">
                                      Edit
                                    </span>
                                  )}
                                </div>

                                {block.span > 1 && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-200 bg-white/60 dark:bg-black/25 px-1.5 py-0.5 rounded-md">
                                    <FlaskConical className="w-2.5 h-2.5" />
                                    {block.span}h
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center justify-between gap-1">
                                {primary.entry.room ? (
                                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-600 dark:text-slate-300 truncate">
                                    <MapPin className="w-2.5 h-2.5 shrink-0 opacity-70" />
                                    {primary.entry.room}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-slate-400">
                                    No room
                                  </span>
                                )}
                                {primary.entry.notes && (
                                  <StickyNote
                                    className="w-3 h-3 text-amber-500 shrink-0"
                                    aria-label={primary.entry.notes}
                                  />
                                )}
                              </div>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subject Legend & Hours Breakdown */}
      {subjectSummary.length > 0 && (
        <div className="rounded-2xl border border-pink-200/80 dark:border-pink-300/[0.12] bg-white/85 dark:bg-[#1b0c19]/75 backdrop-blur-xl px-4 py-3 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-400 mr-1">
            Subjects:
          </span>
          {subjectSummary.map(([code, info]) => {
            const meta = getSubjectMeta(code, info.isLab);
            return (
              <div
                key={code}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs ${meta.accentBg} ${meta.accentBorder}`}
              >
                <span className={`w-2 h-2 rounded-full ${meta.dotColor}`} />
                <span className={`font-semibold ${meta.accentText}`}>
                  {code}
                </span>
                <span className="text-slate-600 dark:text-slate-300 hidden sm:inline">
                  · {meta.name}
                </span>
                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 ml-0.5">
                  ({info.hours}h)
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
