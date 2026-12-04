"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import { TRACK_LABELS } from "@/lib/subjects";
import {
  DAYS_ORDER,
  getMergedDayPeriods,
} from "@/lib/timetable-utils";
import { SectionTimetable, TimetableDataset } from "@/types/timetable";

interface SectionSelectorProps {
  dataset: TimetableDataset;
  coreSectionId: string;
  electiveSectionId: string;
  onSelectCore: (id: string) => void;
  onSelectElective: (id: string) => void;
  showP10: boolean;
  onToggleP10: () => void;
  onJumpToTools: () => void;
}

export function SectionSelector({
  dataset,
  coreSectionId,
  electiveSectionId,
  onSelectCore,
  onSelectElective,
  showP10,
  onToggleP10,
  onJumpToTools,
}: SectionSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const coreSections = useMemo(
    () => dataset.sections.filter((s) => s.category === "core"),
    [dataset.sections]
  );

  const electiveSections = useMemo(
    () => dataset.sections.filter((s) => s.category === "elective"),
    [dataset.sections]
  );

  const filteredCore = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return coreSections;
    return coreSections.filter(
      (s) =>
        s.id.toLowerCase().includes(q) || s.track.toLowerCase().includes(q)
    );
  }, [coreSections, searchQuery]);

  const coreGroups = useMemo(() => {
    const map = new Map<string, SectionTimetable[]>();
    for (const s of filteredCore) {
      if (!map.has(s.track)) map.set(s.track, []);
      map.get(s.track)!.push(s);
    }
    return Array.from(map.entries());
  }, [filteredCore]);

  const electiveGroups = useMemo(() => {
    const map = new Map<string, SectionTimetable[]>();
    for (const s of electiveSections) {
      if (!map.has(s.track)) map.set(s.track, []);
      map.get(s.track)!.push(s);
    }
    return Array.from(map.entries());
  }, [electiveSections]);

  const activeCore =
    coreSections.find((s) => s.id === coreSectionId) ?? coreSections[0] ?? null;
  const activeElective =
    electiveSections.find((s) => s.id === electiveSectionId) ?? null;

  const stats = useMemo(() => {
    let lectureHours = 0;
    let labHours = 0;
    let clashCount = 0;
    const subjects = new Set<string>();

    for (const day of DAYS_ORDER) {
      const cells = getMergedDayPeriods(
        day,
        dataset.periods,
        activeCore,
        activeElective
      );
      for (const cell of cells) {
        if (cell.hasClash) clashCount += 1;
        for (const item of cell.items) {
          if (item.entry.cancelled) continue;
          subjects.add(item.entry.subject);
          if (item.entry.type === "lab") labHours += 1;
          else lectureHours += 1;
        }
      }
    }

    return {
      totalHours: lectureHours + labHours,
      lectureHours,
      labHours,
      clashCount,
      subjectCount: subjects.size,
    };
  }, [dataset.periods, activeCore, activeElective]);

  const stepCore = (delta: number) => {
    const idx = coreSections.findIndex((s) => s.id === coreSectionId);
    if (idx === -1) return;
    const nextIdx =
      (idx + delta + coreSections.length) % coreSections.length;
    onSelectCore(coreSections[nextIdx].id);
  };

  return (
    <section className="no-print rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.025] backdrop-blur-xl p-4 shadow-sm">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Pickers */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                const exact = coreSections.find(
                  (s) => s.id.toLowerCase() === val.trim().toLowerCase()
                );
                if (exact) onSelectCore(exact.id);
              }}
              placeholder="Jump to section (e.g. CS14)..."
              className="w-full sm:w-48 pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0c111e] text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          {/* Core Section Dropdown + Stepper */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mr-1 hidden md:inline">
              Core
            </span>
            <button
              onClick={() => stepCore(-1)}
              title="Previous Core Section"
              className="p-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <select
              aria-label="Core Section"
              value={coreSectionId}
              onChange={(e) => onSelectCore(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0c111e] px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
            >
              {coreGroups.map(([track, list]) => (
                <optgroup key={track} label={TRACK_LABELS[track] ?? track}>
                  {list.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} ({s.track})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <button
              onClick={() => stepCore(1)}
              title="Next Core Section"
              className="p-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* PE-3 Elective Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 hidden md:inline">
              PE-3 Elective
            </span>
            <select
              aria-label="PE-3 Elective Section"
              value={electiveSectionId}
              onChange={(e) => onSelectElective(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0c111e] px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
            >
              <option value="">No Elective Merged</option>
              {electiveGroups.map(([track, list]) => (
                <optgroup key={track} label={TRACK_LABELS[track] ?? track}>
                  {list.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} · {TRACK_LABELS[s.track]?.replace("PE-3 · ", "") ?? s.track}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        {/* Weekly Summary Badges + P10 Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          {electiveSectionId && (
            <button
              onClick={onJumpToTools}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                stats.clashCount > 0
                  ? "bg-rose-500/15 border-rose-500/35 text-rose-600 dark:text-rose-300"
                  : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300"
              }`}
              title="Click to check zero-clash electives in Smart Tools"
            >
              {stats.clashCount > 0 ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{stats.clashCount} Clash!</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>0 Clashes</span>
                </>
              )}
            </button>
          )}

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.07] px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300">
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            <span className="font-semibold">{stats.totalHours}h</span>
            <span className="text-slate-400">/wk</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.07] px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300">
            <BookOpen className="w-3.5 h-3.5 text-cyan-500" />
            <span>{stats.lectureHours}h Lec</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.07] px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300">
            <FlaskConical className="w-3.5 h-3.5 text-emerald-500" />
            <span>{stats.labHours}h Lab</span>
          </div>

          <button
            onClick={onToggleP10}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
              showP10
                ? "bg-indigo-500/15 border-indigo-500/35 text-indigo-600 dark:text-indigo-300"
                : "bg-slate-100 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/[0.07] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
            title="Toggle 5:00 PM - 6:00 PM slot (P10)"
          >
            <Sparkles className="w-3 h-3" />
            <span>P10 (5–6 PM)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
