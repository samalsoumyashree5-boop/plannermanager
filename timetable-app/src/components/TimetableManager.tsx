"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import defaultDataJson from "@/data/timetable-data.json";
import {
  DAYS_ORDER,
  computeLiveStatus,
  getJsDayName,
} from "@/lib/timetable-utils";
import {
  DayName,
  MergedSpanBlock,
  PeriodEntry,
  TimetableDataset,
  UserPreferences,
} from "@/types/timetable";
import { ActiveTab, HeaderBar } from "./HeaderBar";
import { LiveStatusHero } from "./LiveStatusHero";
import { SectionSelector } from "./SectionSelector";
import { WeekGridView } from "./WeekGridView";
import { DayTimelineView } from "./DayTimelineView";
import { ToolsView } from "./ToolsView";
import { EditPeriodModal } from "./EditPeriodModal";
import { ImportExportModal } from "./ImportExportModal";

const DEFAULT_DATASET = defaultDataJson as unknown as TimetableDataset;
const STORAGE_DATASET_KEY = "chronos6_dataset_v1";
const STORAGE_PREFS_KEY = "chronos6_prefs_v1";
const STORAGE_EVENT = "chronos6-storage";

const DEFAULT_PREFS: UserPreferences = {
  coreSectionId: "CS1",
  electiveSectionId: "",
  theme: "dark",
  showP10: false,
};

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

export function TimetableManager() {
  const rawDataset = useSyncExternalStore(
    subscribeStorage,
    () => {
      try {
        return localStorage.getItem(STORAGE_DATASET_KEY);
      } catch {
        return null;
      }
    },
    () => null
  );

  const rawPrefs = useSyncExternalStore(
    subscribeStorage,
    () => {
      try {
        return localStorage.getItem(STORAGE_PREFS_KEY);
      } catch {
        return null;
      }
    },
    () => null
  );

  const { dataset, hasCustomEdits } = useMemo(() => {
    if (rawDataset) {
      try {
        const parsed = JSON.parse(rawDataset) as TimetableDataset;
        if (parsed?.sections?.length) {
          return { dataset: parsed, hasCustomEdits: true };
        }
      } catch {
        // Fallback to default
      }
    }
    return { dataset: DEFAULT_DATASET, hasCustomEdits: false };
  }, [rawDataset]);

  const prefs = useMemo<UserPreferences>(() => {
    if (rawPrefs) {
      try {
        const parsed = JSON.parse(rawPrefs) as Partial<UserPreferences>;
        return { ...DEFAULT_PREFS, ...parsed };
      } catch {
        // Fallback to default
      }
    }
    return DEFAULT_PREFS;
  }, [rawPrefs]);

  const updatePrefs = (updater: (prev: UserPreferences) => UserPreferences) => {
    const next = updater(prefs);
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // ignore
    }
  };

  const [activeTab, setActiveTab] = useState<ActiveTab>("week");
  const [userSelectedDay, setUserSelectedDay] = useState<DayName | null>(null);

  const [now, setNow] = useState<Date | null>(null);
  const [simulatedDay, setSimulatedDay] = useState<DayName | null>(null);
  const [simulatedHour, setSimulatedHour] = useState<number | null>(null);

  const [editingTarget, setEditingTarget] = useState<{
    day: DayName;
    block: MergedSpanBlock;
  } | null>(null);
  const [showImportExport, setShowImportExport] = useState(false);

  const selectedDay: DayName =
    userSelectedDay ?? (now ? getJsDayName(now) ?? "Monday" : "Monday");

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [prefs.theme]);

  // 1-second real-time ticker
  useEffect(() => {
    const initTimer = setTimeout(() => setNow(new Date()), 0);
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(id);
    };
  }, []);

  const effectiveDate = useMemo(() => {
    if (!now || simulatedHour === null) return now;
    const d = new Date(now);
    d.setHours(simulatedHour, 20, 0, 0);
    return d;
  }, [now, simulatedHour]);

  const coreSection = useMemo(() => {
    return (
      dataset.sections.find((s) => s.id === prefs.coreSectionId) ??
      dataset.sections.find((s) => s.category === "core") ??
      dataset.sections[0] ??
      null
    );
  }, [dataset.sections, prefs.coreSectionId]);

  const electiveSection = useMemo(() => {
    if (!prefs.electiveSectionId) return null;
    return (
      dataset.sections.find((s) => s.id === prefs.electiveSectionId) ?? null
    );
  }, [dataset.sections, prefs.electiveSectionId]);

  const liveStatus = useMemo(
    () =>
      computeLiveStatus(
        effectiveDate,
        dataset.periods,
        coreSection,
        electiveSection,
        simulatedDay
      ),
    [effectiveDate, dataset.periods, coreSection, electiveSection, simulatedDay]
  );

  const persistDataset = (nextDataset: TimetableDataset, edited: boolean) => {
    try {
      if (edited) {
        localStorage.setItem(STORAGE_DATASET_KEY, JSON.stringify(nextDataset));
      } else {
        localStorage.removeItem(STORAGE_DATASET_KEY);
      }
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // ignore quota issues
    }
  };

  const handleSaveSlot = ({
    targetSectionId,
    day,
    startPeriod,
    span,
    entry,
  }: {
    targetSectionId: string;
    day: DayName;
    startPeriod: number;
    span: number;
    entry: PeriodEntry | null;
  }) => {
    const updatedSections = dataset.sections.map((sec) => {
      if (sec.id !== targetSectionId) return sec;
      const nextDays = { ...sec.days };
      const nextDaySched = { ...(nextDays[day] || {}) };

      for (let p = startPeriod; p < startPeriod + span; p++) {
        const key = String(p);
        if (entry === null) {
          delete nextDaySched[key];
        } else {
          nextDaySched[key] = { ...entry };
        }
      }
      nextDays[day] = nextDaySched;
      return { ...sec, days: nextDays };
    });

    persistDataset({ ...dataset, sections: updatedSections }, true);
  };

  const handleImportDataset = (newData: TimetableDataset) => {
    persistDataset(newData, true);
    const hasCurrentCore = newData.sections.some(
      (s) => s.id === prefs.coreSectionId
    );
    const firstCore =
      newData.sections.find((s) => s.category === "core") ?? newData.sections[0];
    updatePrefs((p) => ({
      ...p,
      coreSectionId: hasCurrentCore ? p.coreSectionId : firstCore?.id ?? "CS1",
      electiveSectionId: newData.sections.some(
        (s) => s.id === p.electiveSectionId
      )
        ? p.electiveSectionId
        : "",
    }));
  };

  const handleResetDefault = () => {
    persistDataset(DEFAULT_DATASET, false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fb] dark:bg-[#060911] relative overflow-x-hidden">
      {/* Subtle Ambient Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 -left-32 w-[480px] h-[480px] rounded-full bg-indigo-500/[0.09] dark:bg-indigo-500/[0.12] blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-[420px] h-[420px] rounded-full bg-cyan-500/[0.08] dark:bg-cyan-500/[0.08] blur-3xl" />
      </div>

      <HeaderBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={prefs.theme}
        onToggleTheme={() =>
          updatePrefs((p) => ({
            ...p,
            theme: p.theme === "dark" ? "light" : "dark",
          }))
        }
        onOpenImportExport={() => setShowImportExport(true)}
        sourceFile={dataset.sourceFile}
        hasCustomEdits={hasCustomEdits}
      />

      <main className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-5">
        <LiveStatusHero
          now={effectiveDate}
          liveStatus={liveStatus}
          periods={dataset.periods}
          simulatedDay={simulatedDay}
          simulatedHour={simulatedHour}
          onChangeSimulation={(d, h) => {
            setSimulatedDay(d);
            setSimulatedHour(h);
            if (d) setUserSelectedDay(d);
          }}
          coreSectionId={coreSection?.id ?? "—"}
          electiveSectionId={electiveSection?.id ?? ""}
        />

        <SectionSelector
          dataset={dataset}
          coreSectionId={coreSection?.id ?? ""}
          electiveSectionId={electiveSection?.id ?? ""}
          onSelectCore={(id) =>
            updatePrefs((p) => ({ ...p, coreSectionId: id }))
          }
          onSelectElective={(id) =>
            updatePrefs((p) => ({ ...p, electiveSectionId: id }))
          }
          showP10={prefs.showP10}
          onToggleP10={() =>
            updatePrefs((p) => ({ ...p, showP10: !p.showP10 }))
          }
          onJumpToTools={() => setActiveTab("tools")}
        />

        {activeTab === "week" && (
          <WeekGridView
            periods={dataset.periods}
            coreSection={coreSection}
            electiveSection={electiveSection}
            liveStatus={liveStatus}
            showP10={prefs.showP10}
            onEditCell={(day, block) => setEditingTarget({ day, block })}
            onSelectDayFocus={(day) => {
              setUserSelectedDay(day);
              setActiveTab("day");
            }}
          />
        )}

        {activeTab === "day" && (
          <DayTimelineView
            selectedDay={
              DAYS_ORDER.includes(selectedDay) ? selectedDay : "Monday"
            }
            onSelectDay={setUserSelectedDay}
            periods={dataset.periods}
            coreSection={coreSection}
            electiveSection={electiveSection}
            liveStatus={liveStatus}
            showP10={prefs.showP10}
            onEditCell={(day, block) => setEditingTarget({ day, block })}
          />
        )}

        {activeTab === "tools" && (
          <ToolsView
            dataset={dataset}
            coreSection={coreSection}
            electiveSectionId={electiveSection?.id ?? ""}
            onSelectElective={(id) =>
              updatePrefs((p) => ({ ...p, electiveSectionId: id }))
            }
            liveStatus={liveStatus}
          />
        )}
      </main>

      <footer className="no-print relative z-10 border-t border-slate-200/70 dark:border-white/[0.06] py-3 px-4 sm:px-6 text-center text-[11px] text-slate-400">
        Chronos 6 · Loaded {dataset.sections.length} sections from{" "}
        <span className="font-mono">{dataset.sourceFile}</span> · Click any
        period cell to customize &amp; auto-save locally.
      </footer>

      {editingTarget && coreSection && (
        <EditPeriodModal
          day={editingTarget.day}
          block={editingTarget.block}
          periods={dataset.periods}
          coreSectionId={coreSection.id}
          electiveSectionId={electiveSection?.id ?? ""}
          onSave={handleSaveSlot}
          onClose={() => setEditingTarget(null)}
        />
      )}

      {showImportExport && (
        <ImportExportModal
          dataset={dataset}
          coreSection={coreSection}
          electiveSection={electiveSection}
          onImportDataset={handleImportDataset}
          onResetDefault={handleResetDefault}
          onClose={() => setShowImportExport(false)}
        />
      )}
    </div>
  );
}
