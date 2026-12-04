"use client";

import React from "react";
import {
  CalendarDays,
  Clock,
  FileSpreadsheet,
  Moon,
  Sparkles,
  Sun,
  Upload,
} from "lucide-react";

export type ActiveTab = "week" | "day" | "tools";

interface HeaderBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenImportExport: () => void;
  sourceFile: string;
  hasCustomEdits: boolean;
}

export function HeaderBar({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  onOpenImportExport,
  sourceFile,
  hasCustomEdits,
}: HeaderBarProps) {
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "week",
      label: "Week Matrix",
      icon: <CalendarDays className="w-4 h-4" />,
    },
    {
      id: "day",
      label: "Day Timeline",
      icon: <Clock className="w-4 h-4" />,
    },
    {
      id: "tools",
      label: "Smart Tools",
      icon: <Sparkles className="w-4 h-4" />,
    },
  ];

  return (
    <header className="no-print sticky top-0 z-30 backdrop-blur-xl bg-white/80 dark:bg-[#060911]/80 border-b border-slate-200/80 dark:border-white/[0.07]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
            <CalendarDays className="w-5 h-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#060911]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white truncate">
                Chronos<span className="text-indigo-500">6</span>
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <FileSpreadsheet className="w-3 h-3 text-emerald-500" />
                <span className="truncate max-w-[160px]">{sourceFile}</span>
              </span>
              {hasCustomEdits && (
                <span className="hidden md:inline-flex items-center rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-300">
                  Edited
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              6th Semester Live Timetable Manager
            </p>
          </div>
        </div>

        {/* Center Segmented Control */}
        <nav
          aria-label="Primary Views"
          className="hidden md:flex items-center p-1 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.07]"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-white dark:bg-white/[0.11] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenImportExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-indigo-500 hover:bg-indigo-600 text-white shadow-sm shadow-indigo-500/25 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import / Export</span>
          </button>

          <button
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="inline-flex items-center justify-center h-8 w-8 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Tab Strip */}
      <div className="md:hidden border-t border-slate-200/70 dark:border-white/[0.06] px-4 py-1.5 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                active
                  ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
