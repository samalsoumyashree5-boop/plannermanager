"use client";

import React, { useState } from "react";
import { Ban, FlaskConical, Save, Trash2, X } from "lucide-react";
import { SUBJECT_CATALOG } from "@/lib/subjects";
import {
  DayName,
  MergedSpanBlock,
  PeriodDef,
  PeriodEntry,
} from "@/types/timetable";

interface EditPeriodModalProps {
  day: DayName;
  block: MergedSpanBlock;
  periods: PeriodDef[];
  coreSectionId: string;
  electiveSectionId: string;
  onSave: (params: {
    targetSectionId: string;
    day: DayName;
    startPeriod: number;
    span: number;
    entry: PeriodEntry | null;
  }) => void;
  onClose: () => void;
}

export function EditPeriodModal({
  day,
  block,
  periods,
  coreSectionId,
  electiveSectionId,
  onSave,
  onClose,
}: EditPeriodModalProps) {
  const existingItem = block.items[0];
  const initialTarget =
    existingItem?.source === "elective" && electiveSectionId
      ? electiveSectionId
      : coreSectionId;

  const [targetSectionId, setTargetSectionId] = useState(initialTarget);
  const [subject, setSubject] = useState(existingItem?.entry.subject ?? "");
  const [room, setRoom] = useState(existingItem?.entry.room ?? "");
  const [type, setType] = useState<"lecture" | "lab">(
    existingItem?.entry.type ?? "lecture"
  );
  const [span, setSpan] = useState<number>(block.span);
  const [instructor, setInstructor] = useState(
    existingItem?.entry.instructor ?? ""
  );
  const [notes, setNotes] = useState(existingItem?.entry.notes ?? "");
  const [cancelled, setCancelled] = useState(
    Boolean(existingItem?.entry.cancelled)
  );

  const startPeriodDef = periods.find((p) => p.id === block.startPeriod);
  const maxSpan = Math.min(4, 10 - block.startPeriod + 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedSub = subject.trim().toUpperCase();
    if (!trimmedSub) {
      onSave({
        targetSectionId,
        day,
        startPeriod: block.startPeriod,
        span,
        entry: null,
      });
      onClose();
      return;
    }

    onSave({
      targetSectionId,
      day,
      startPeriod: block.startPeriod,
      span,
      entry: {
        subject: trimmedSub,
        room: room.trim(),
        type,
        instructor: instructor.trim() || undefined,
        notes: notes.trim() || undefined,
        cancelled: cancelled || undefined,
        source: targetSectionId === electiveSectionId ? "elective" : "custom",
      },
    });
    onClose();
  };

  const handleClear = () => {
    onSave({
      targetSectionId,
      day,
      startPeriod: block.startPeriod,
      span,
      entry: null,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-pink-200 dark:border-pink-300/[0.15] bg-white dark:bg-[#1a0b18] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-pink-200/80 dark:border-pink-300/[0.1] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-rose-950 dark:text-pink-50">
              Update Timetable Slot
            </h3>
            <p className="text-xs text-rose-500/80 dark:text-pink-200/70 mt-0.5 font-mono">
              {day} · P{block.startPeriod}
              {span > 1 ? `–P${block.startPeriod + span - 1}` : ""} (
              {startPeriodDef?.display})
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-rose-400 hover:text-rose-700 dark:hover:text-pink-100 hover:bg-pink-50 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Target Section if Elective is also active */}
          {electiveSectionId && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTargetSectionId(coreSectionId)}
                className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  targetSectionId === coreSectionId
                    ? "bg-pink-500/15 border-pink-500 text-pink-600 dark:text-pink-200"
                    : "border-pink-200 dark:border-pink-300/[0.1] text-rose-500"
                }`}
              >
                Core ({coreSectionId})
              </button>
              <button
                type="button"
                onClick={() => setTargetSectionId(electiveSectionId)}
                className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  targetSectionId === electiveSectionId
                    ? "bg-pink-500/15 border-pink-500 text-pink-600 dark:text-pink-200"
                    : "border-pink-200 dark:border-pink-300/[0.1] text-rose-500"
                }`}
              >
                Elective ({electiveSectionId})
              </button>
            </div>
          )}

          {/* Subject Code + Quick Chips */}
          <div>
            <label className="block text-xs font-medium text-rose-800 dark:text-pink-200 mb-1.5">
              Subject Code
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. ML, AI, AIL, ADL, NLP..."
              className="w-full rounded-xl border border-pink-200 dark:border-pink-300/[0.15] bg-pink-50/60 dark:bg-white/[0.04] px-3 py-2 text-sm font-semibold text-rose-950 dark:text-pink-50 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
            />
            <div className="flex items-center gap-1.5 flex-wrap mt-2">
              {["AI", "ML", "UHV", "AIL", "ADL", "CC", "NLP", "SPM"].map(
                (code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setSubject(code);
                      const meta = SUBJECT_CATALOG[code];
                      if (meta?.category === "lab") setType("lab");
                      else setType("lecture");
                    }}
                    className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-pink-100/80 dark:bg-white/[0.06] text-rose-700 dark:text-pink-200 hover:bg-pink-500/20 hover:text-pink-600 cursor-pointer"
                  >
                    {code}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-rose-800 dark:text-pink-200 mb-1.5">
                Room / Lab Code
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. C25-A207"
                className="w-full rounded-xl border border-pink-200 dark:border-pink-300/[0.15] bg-pink-50/60 dark:bg-white/[0.04] px-3 py-2 text-xs font-mono text-rose-950 dark:text-pink-50 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-rose-800 dark:text-pink-200 mb-1.5">
                Duration Span
              </label>
              <select
                aria-label="Duration Span"
                value={span}
                onChange={(e) => setSpan(Number(e.target.value))}
                className="w-full rounded-xl border border-pink-200 dark:border-pink-300/[0.15] bg-pink-50/60 dark:bg-[#220e1f] px-3 py-2 text-xs text-rose-950 dark:text-pink-50 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              >
                {Array.from({ length: maxSpan }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} Period{n > 1 ? "s" : ""} ({n} hr{n > 1 ? "s" : ""})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-rose-800 dark:text-pink-200 mb-1.5">
                Class Type
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setType("lecture")}
                  className={`py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                    type === "lecture"
                      ? "bg-pink-500/15 border-pink-500 text-pink-600 dark:text-pink-200"
                      : "border-pink-200 dark:border-pink-300/[0.1] text-rose-500"
                  }`}
                >
                  Lecture
                </button>
                <button
                  type="button"
                  onClick={() => setType("lab")}
                  className={`py-2 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer ${
                    type === "lab"
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-300"
                      : "border-pink-200 dark:border-pink-300/[0.1] text-rose-500"
                  }`}
                >
                  <FlaskConical className="w-3 h-3" />
                  Lab
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-rose-800 dark:text-pink-200 mb-1.5">
                Instructor (optional)
              </label>
              <input
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="Prof. Name"
                className="w-full rounded-xl border border-pink-200 dark:border-pink-300/[0.15] bg-pink-50/60 dark:bg-white/[0.04] px-3 py-2 text-xs text-rose-950 dark:text-pink-50 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-rose-800 dark:text-pink-200 mb-1.5">
              Notes / Reminder (optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Quiz 2, Bring Lab Record..."
              className="w-full rounded-xl border border-pink-200 dark:border-pink-300/[0.15] bg-pink-50/60 dark:bg-white/[0.04] px-3 py-2 text-xs text-rose-950 dark:text-pink-50 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-rose-700 dark:text-pink-200 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={cancelled}
              onChange={(e) => setCancelled(e.target.checked)}
              className="rounded border-pink-300 accent-pink-500"
            />
            <Ban className="w-3.5 h-3.5 text-rose-400" />
            <span>Mark class as cancelled / holiday</span>
          </label>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-pink-200/80 dark:border-pink-300/[0.1] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Slot
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl border border-pink-200 dark:border-pink-300/[0.15] text-xs font-medium text-rose-700 dark:text-pink-200 hover:bg-pink-50 dark:hover:bg-white/[0.05] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-xs font-semibold shadow-sm shadow-pink-500/25 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
