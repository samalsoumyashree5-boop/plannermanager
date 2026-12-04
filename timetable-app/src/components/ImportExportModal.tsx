"use client";

import React, { useRef, useState } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import {
  exportSectionToIcs,
  parseTimetableWorkbook,
} from "@/lib/timetable-utils";
import { SectionTimetable, TimetableDataset } from "@/types/timetable";

interface ImportExportModalProps {
  dataset: TimetableDataset;
  coreSection: SectionTimetable | null;
  electiveSection: SectionTimetable | null;
  onImportDataset: (newData: TimetableDataset) => void;
  onResetDefault: () => void;
  onClose: () => void;
}

export function ImportExportModal({
  dataset,
  coreSection,
  electiveSection,
  onImportDataset,
  onResetDefault,
  onClose,
}: ImportExportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const parsed = parseTimetableWorkbook(buf, file.name);
      onImportDataset(parsed);
      setStatusMsg({
        type: "success",
        text: `Loaded ${parsed.sections.length} sections from "${file.name}"!`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to parse Excel file. Check format.",
      });
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportIcs = () => {
    const ics = exportSectionToIcs(
      dataset.periods,
      coreSection,
      electiveSection
    );
    const name = `${coreSection?.id ?? "timetable"}${
      electiveSection ? `-${electiveSection.id}` : ""
    }.ics`;
    downloadFile(ics, name, "text/calendar;charset=utf-8");
  };

  const handleExportJson = () => {
    downloadFile(
      JSON.stringify(dataset, null, 2),
      "timetable-backup.json",
      "application/json"
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0b101d] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Excel Sync, Export & Backup
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Upload a newer Excel sheet to update all sections instantly.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Drag & Drop Excel Upload */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
              dragging
                ? "border-indigo-500 bg-indigo-500/10"
                : "border-slate-300 dark:border-white/[0.12] hover:border-indigo-500/60 hover:bg-slate-50 dark:hover:bg-white/[0.03]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            <Upload className="w-7 h-7 mx-auto text-indigo-500 mb-2" />
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Drop an updated <code>.xlsx</code> timetable here, or click to browse
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Supports the university timetable format (Section, Day, P1–P10)
            </p>
          </div>

          {statusMsg && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2 ${
                statusMsg.type === "success"
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* Export Grid */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Export Active Schedule ({coreSection?.id}
              {electiveSection ? ` + ${electiveSection.id}` : ""})
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleExportIcs}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] hover:border-indigo-500/50 p-3 text-left transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 text-indigo-500 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Calendar (.ics)
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Google / Apple Cal
                  </div>
                </div>
              </button>

              <button
                onClick={handleExportJson}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] hover:border-indigo-500/50 p-3 text-left transition-colors cursor-pointer"
              >
                <FileJson className="w-4 h-4 text-cyan-500 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    JSON Backup
                  </div>
                  <div className="text-[10px] text-slate-400">
                    All sections & edits
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  onClose();
                  setTimeout(() => window.print(), 150);
                }}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] hover:border-indigo-500/50 p-3 text-left transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-emerald-500 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Print / PDF
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Clean printable grid
                  </div>
                </div>
              </button>

              <a
                href="/6th-sem-timetable.xlsx"
                download="6th Sem timetable.xlsx"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] hover:border-indigo-500/50 p-3 text-left transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-amber-500 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Original Excel
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Download .xlsx
                  </div>
                </div>
              </a>
            </div>
          </div>

          {/* Reset Footer */}
          <div className="pt-3 border-t border-slate-200 dark:border-white/[0.07] flex items-center justify-between">
            <button
              onClick={() => {
                onResetDefault();
                setStatusMsg({
                  type: "success",
                  text: "Restored original 6th Sem timetable.xlsx dataset.",
                });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Default Excel Data
            </button>

            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 hidden" />
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
