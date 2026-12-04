"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  DoorOpen,
  Search,
  Sparkles,
} from "lucide-react";
import { TRACK_LABELS } from "@/lib/subjects";
import {
  DAYS_ORDER,
  LiveStatus,
  analyzeElectiveCompatibility,
  findRoomAvailability,
} from "@/lib/timetable-utils";
import { DayName, SectionTimetable, TimetableDataset } from "@/types/timetable";

interface ToolsViewProps {
  dataset: TimetableDataset;
  coreSection: SectionTimetable | null;
  electiveSectionId: string;
  onSelectElective: (id: string) => void;
  liveStatus: LiveStatus;
}

export function ToolsView({
  dataset,
  coreSection,
  electiveSectionId,
  onSelectElective,
  liveStatus,
}: ToolsViewProps) {
  const [roomDay, setRoomDay] = useState<DayName>(liveStatus.day ?? "Monday");
  const [roomPeriod, setRoomPeriod] = useState<number>(
    liveStatus.currentPeriod?.id ?? 3
  );
  const [roomFilter, setRoomFilter] = useState("");
  const [onlyClassrooms, setOnlyClassrooms] = useState(true);

  const [elecTrackFilter, setElecTrackFilter] = useState("ALL");
  const [onlyZeroClash, setOnlyZeroClash] = useState(false);

  const availability = useMemo(
    () => findRoomAvailability(dataset, roomDay, roomPeriod),
    [dataset, roomDay, roomPeriod]
  );

  const filteredFreeRooms = useMemo(() => {
    const q = roomFilter.trim().toLowerCase();
    return availability.freeRooms.filter((r) => {
      if (onlyClassrooms && r.includes("(L)")) return false;
      if (q && !r.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [availability.freeRooms, roomFilter, onlyClassrooms]);

  const compatibility = useMemo(
    () => analyzeElectiveCompatibility(dataset, coreSection),
    [dataset, coreSection]
  );

  const electiveTracks = useMemo(() => {
    const s = new Set<string>();
    compatibility.forEach((c) => s.add(c.section.track));
    return Array.from(s);
  }, [compatibility]);

  const filteredElectives = useMemo(() => {
    return compatibility
      .filter((c) => {
        if (elecTrackFilter !== "ALL" && c.section.track !== elecTrackFilter)
          return false;
        if (onlyZeroClash && c.clashCount > 0) return false;
        return true;
      })
      .sort((a, b) => a.clashCount - b.clashCount);
  }, [compatibility, elecTrackFilter, onlyZeroClash]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Free Room Finder */}
      <div className="lg:col-span-6 rounded-2xl border border-pink-200/80 dark:border-pink-300/[0.12] bg-white/85 dark:bg-[#1b0c19]/75 backdrop-blur-xl p-5 shadow-sm shadow-pink-500/5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-rose-950 dark:text-pink-50 flex items-center gap-2">
              <DoorOpen className="w-4 h-4 text-pink-500" />
              Free Room Finder
            </h2>
            <p className="text-xs text-rose-500/80 dark:text-pink-200/70 mt-0.5">
              Cross-checks all {dataset.sections.length} sections to find empty
              classrooms in Campus 25.
            </p>
          </div>
          {liveStatus.day && liveStatus.currentPeriod && (
            <button
              onClick={() => {
                setRoomDay(liveStatus.day!);
                setRoomPeriod(liveStatus.currentPeriod!.id);
              }}
              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-pink-500/15 text-pink-600 dark:text-pink-200 border border-pink-400/35 hover:bg-pink-500/25 cursor-pointer"
            >
              Jump to Now
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <select
            aria-label="Room Day"
            value={roomDay}
            onChange={(e) => setRoomDay(e.target.value as DayName)}
            className="rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/60 dark:bg-[#220e1f] px-3 py-2 text-xs text-rose-950 dark:text-pink-50"
          >
            {DAYS_ORDER.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Room Period"
            value={roomPeriod}
            onChange={(e) => setRoomPeriod(Number(e.target.value))}
            className="rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/60 dark:bg-[#220e1f] px-3 py-2 text-xs text-rose-950 dark:text-pink-50"
          >
            {dataset.periods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} ({p.start}–{p.end})
              </option>
            ))}
          </select>

          <div className="col-span-2 sm:col-span-1 relative">
            <Search className="w-3.5 h-3.5 text-pink-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
              placeholder="Filter (e.g. A2)"
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/60 dark:bg-[#220e1f] text-xs text-rose-950 dark:text-pink-50"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {filteredFreeRooms.length} free rooms
            </span>
            <span className="text-rose-300">·</span>
            <span className="text-rose-500/80 dark:text-pink-200/70">
              {availability.occupied.length} occupied
            </span>
          </div>
          <label className="inline-flex items-center gap-1.5 text-rose-700 dark:text-pink-200 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyClassrooms}
              onChange={(e) => setOnlyClassrooms(e.target.checked)}
              className="rounded border-pink-300 accent-pink-500"
            />
            <span>Hide Labs (L)</span>
          </label>
        </div>

        <div className="max-h-[360px] overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {filteredFreeRooms.map((room) => (
            <div
              key={room}
              className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3 py-2 text-xs font-mono text-emerald-700 dark:text-emerald-300"
            >
              <Building2 className="w-3.5 h-3.5 shrink-0 opacity-75" />
              <span className="truncate">{room}</span>
            </div>
          ))}
          {filteredFreeRooms.length === 0 && (
            <div className="col-span-full py-8 text-center text-xs text-rose-400">
              No matching free rooms for this slot.
            </div>
          )}
        </div>
      </div>

      {/* Right: Zero-Clash Elective Compatibility */}
      <div className="lg:col-span-6 rounded-2xl border border-pink-200/80 dark:border-pink-300/[0.12] bg-white/85 dark:bg-[#1b0c19]/75 backdrop-blur-xl p-5 shadow-sm shadow-pink-500/5 flex flex-col gap-4">
        <div>
          <h2 className="text-base font-semibold text-rose-950 dark:text-pink-50 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-500" />
            PE-3 Elective Clash Checker
          </h2>
          <p className="text-xs text-rose-500/80 dark:text-pink-200/70 mt-0.5">
            Compatibility for{" "}
            <strong className="text-rose-900 dark:text-pink-100">
              {coreSection?.id ?? "No Core Selected"}
            </strong>{" "}
            across all {compatibility.length} elective groups.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <select
            aria-label="Filter Elective Track"
            value={elecTrackFilter}
            onChange={(e) => setElecTrackFilter(e.target.value)}
            className="rounded-xl border border-pink-200 dark:border-pink-300/[0.12] bg-pink-50/60 dark:bg-[#220e1f] px-3 py-2 text-xs text-rose-950 dark:text-pink-50"
          >
            <option value="ALL">All PE-3 Electives</option>
            {electiveTracks.map((t) => (
              <option key={t} value={t}>
                {TRACK_LABELS[t] ?? t}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 text-xs text-rose-700 dark:text-pink-200 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyZeroClash}
              onChange={(e) => setOnlyZeroClash(e.target.checked)}
              className="rounded border-pink-300 accent-pink-500"
            />
            <span>Zero-Clash Only</span>
          </label>
        </div>

        <div className="max-h-[380px] overflow-y-auto pr-1 space-y-2">
          {filteredElectives.map(({ section, clashCount, clashSlots }) => {
            const isSelected = section.id === electiveSectionId;
            return (
              <div
                key={section.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-all ${
                  isSelected
                    ? "border-pink-500 bg-pink-500/15"
                    : "border-pink-200/80 dark:border-pink-300/[0.08] bg-pink-50/50 dark:bg-white/[0.03]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-rose-950 dark:text-pink-50">
                      {section.id}
                    </span>
                    <span className="text-[11px] text-rose-500/80 dark:text-pink-200/70 truncate">
                      {TRACK_LABELS[section.track] ?? section.track}
                    </span>
                  </div>
                  {clashCount > 0 ? (
                    <div className="flex items-center gap-1.5 text-[11px] text-rose-600 dark:text-rose-300 mt-1">
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {clashCount} clash:{" "}
                        {clashSlots
                          .map((c) => `${c.day.slice(0, 3)} P${c.periodId} (${c.coreSub})`)
                          .join(", ")}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>Fits cleanly with {coreSection?.id}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() =>
                    onSelectElective(isSelected ? "" : section.id)
                  }
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white"
                      : "bg-white dark:bg-white/[0.08] border border-pink-200 dark:border-pink-300/[0.15] text-rose-700 dark:text-pink-100 hover:bg-pink-500 hover:text-white hover:border-pink-500"
                  }`}
                >
                  {isSelected ? "Active" : "Apply"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
