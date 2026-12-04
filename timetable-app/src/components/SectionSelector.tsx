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
    <section className="no-print rounded-2xl border border-pink-200/80 dark:border-pink-300/[0.12] bg-white/85 dark:bg-[#1b0c19]/75 backdrop-blur-xl p-4 shadow-sm shadow-pink-500/5">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Pickers */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-pink-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
              className="w-full sm:w-48 pl-8 pr-3 py-2 rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/60 dark:bg-[#220e1f] text-xs text-rose-950 dark:text-pink-50 placeholder:text-rose-400/70 focus:outline-none focus:ring-2 focus:ring-pink-400/45"
            />
          </div>

          {/* Core Section Dropdown + Stepper */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-rose-400 mr-1 hidden md:inline">
              Core
            </span>
            <button
              onClick={() => stepCore(-1)}
              title="Previous Core Section"
              className="p-2 rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/70 dark:bg-white/[0.04] hover:bg-pink-100 dark:hover:bg-pink-500/15 text-rose-700 dark:text-pink-200 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <select
              aria-label="Core Section"
              value={coreSectionId}
              onChange={(e) => onSelectCore(e.target.value)}
              className="rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/70 dark:bg-[#220e1f] px-3 py-2 text-xs font-semibold text-rose-950 dark:text-pink-50 focus:outline-none focus:ring-2 focus:ring-pink-400/45 cursor-pointer"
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
              className="p-2 rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/70 dark:bg-white/[0.04] hover:bg-pink-100 dark:hover:bg-pink-500/15 text-rose-700 dark:text-pink-200 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* PE-3 Elective Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-rose-400 hidden md:inline">
              PE-3 Elective
            </span>
            <select
              aria-label="PE-3 Elective Section"
              value={electiveSectionId}
              onChange={(e) => onSelectElective(e.target.value)}
              className="rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/70 dark:bg-[#220e1f] px-3 py-2 text-xs font-medium text-rose-900 dark:text-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-400/45 cursor-pointer"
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

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-pink-50 dark:bg-white/[0.04] border border-pink-200/80 dark:border-pink-300/[0.1] px-2.5 py-1.5 text-xs text-rose-800 dark:text-pink-100">
            <Layers className="w-3.5 h-3.5 text-pink-500" />
            <span className="font-semibold">{stats.totalHours}h</span>
            <span className="text-rose-400">/wk</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-pink-50 dark:bg-white/[0.04] border border-pink-200/80 dark:border-pink-300/[0.1] px-2.5 py-1.5 text-xs text-rose-800 dark:text-pink-100">
            <BookOpen className="w-3.5 h-3.5 text-fuchsia-500" />
            <span>{stats.lectureHours}h Lec</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-pink-50 dark:bg-white/[0.04] border border-pink-200/80 dark:border-pink-300/[0.1] px-2.5 py-1.5 text-xs text-rose-800 dark:text-pink-100">
            <FlaskConical className="w-3.5 h-3.5 text-rose-500" />
            <span>{stats.labHours}h Lab</span>
          </div>

          <button
            onClick={onToggleP10}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
              showP10
                ? "bg-pink-500/20 border-pink-400/50 text-pink-700 dark:text-pink-200"
                : "bg-pink-50 dark:bg-white/[0.04] border-pink-200/80 dark:border-pink-300/[0.1] text-rose-600/80 dark:text-pink-200/70 hover:text-rose-900 dark:hover:text-pink-50"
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
