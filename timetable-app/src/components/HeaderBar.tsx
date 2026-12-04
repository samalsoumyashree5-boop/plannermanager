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

function MiniBowIcon() {
  return (
    <svg
      viewBox="0 0 24 18"
      fill="none"
      className="w-4 h-3 text-pink-500 dark:text-pink-300 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M11 9C7 3 2 3 3 9C4 13 8 12 11 10Z"
        fill="currentColor"
        fillOpacity="0.45"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M13 9C17 3 22 3 21 9C20 13 16 12 13 10Z"
        fill="currentColor"
        fillOpacity="0.45"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M10.5 10L6 16M13.5 10L18 16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="9.5" r="2" fill="currentColor" />
    </svg>
  );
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
    <header className="no-print sticky top-0 z-30 backdrop-blur-xl bg-white/80 dark:bg-[#160a15]/80 border-b border-pink-200/80 dark:border-pink-300/[0.1]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 via-rose-500 to-fuchsia-500 text-white shadow-lg shadow-pink-500/30">
            <CalendarDays className="w-5 h-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-pink-300 ring-2 ring-white dark:ring-[#160a15]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-semibold tracking-tight text-rose-950 dark:text-pink-50 truncate">
                Chronos<span className="text-pink-500 dark:text-pink-400">6</span>
              </h1>
              <MiniBowIcon />
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-pink-50 dark:bg-pink-500/10 border border-pink-200/90 dark:border-pink-300/20 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:text-pink-200">
                <FileSpreadsheet className="w-3 h-3 text-pink-500" />
                <span className="truncate max-w-[160px]">{sourceFile}</span>
              </span>
              {hasCustomEdits && (
                <span className="hidden md:inline-flex items-center rounded-full bg-fuchsia-500/15 border border-fuchsia-500/30 px-2 py-0.5 text-[11px] font-medium text-fuchsia-600 dark:text-fuchsia-300">
                  Edited
                </span>
              )}
            </div>
            <p className="text-[11px] text-rose-500/80 dark:text-pink-300/70 truncate">
              6th Semester Live Timetable Manager
            </p>
          </div>
        </div>

        {/* Center Segmented Control */}
        <nav
          aria-label="Primary Views"
          className="hidden md:flex items-center p-1 rounded-xl bg-pink-100/70 dark:bg-white/[0.05] border border-pink-200/80 dark:border-pink-300/[0.1]"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-white dark:bg-pink-500/25 text-rose-950 dark:text-pink-50 shadow-sm border border-pink-200/60 dark:border-pink-400/30"
                    : "text-rose-700/75 dark:text-pink-200/70 hover:text-rose-950 dark:hover:text-pink-50"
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
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-sm shadow-pink-500/30 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import / Export</span>
          </button>

          <button
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="inline-flex items-center justify-center h-8 w-8 rounded-xl border border-pink-200 dark:border-pink-300/15 bg-white dark:bg-white/[0.05] text-rose-600 dark:text-pink-200 hover:bg-pink-50 dark:hover:bg-pink-500/15 transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-pink-300" />
            ) : (
              <Moon className="w-4 h-4 text-rose-600" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Tab Strip */}
      <div className="md:hidden border-t border-pink-200/70 dark:border-pink-300/[0.08] px-4 py-1.5 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                active
                  ? "bg-pink-500/15 text-pink-600 dark:text-pink-200 border border-pink-400/35"
                  : "text-rose-700/70 dark:text-pink-200/60"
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
