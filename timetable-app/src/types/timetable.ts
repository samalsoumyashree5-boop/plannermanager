export type DayName = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";

export interface PeriodDef {
  id: number;
  label: string;
  start: string; // "08:00"
  end: string;   // "09:00"
  display: string; // "8:00 AM - 9:00 AM"
}

export interface PeriodEntry {
  subject: string;
  room: string;
  type: "lecture" | "lab";
  instructor?: string;
  notes?: string;
  cancelled?: boolean;
  source?: "core" | "elective" | "custom";
}

export type DaySchedule = Record<string, PeriodEntry>;

export interface SectionTimetable {
  id: string;
  semester: string;
  track: string;
  category: "core" | "elective";
  courseGroupInfo: string;
  days: Record<DayName, DaySchedule>;
}

export interface TimetableDataset {
  sourceFile: string;
  sheetName: string;
  generatedAt: string;
  periods: PeriodDef[];
  daysOfWeek: DayName[];
  sections: SectionTimetable[];
}

export interface MergedSlotItem {
  entry: PeriodEntry;
  source: "core" | "elective" | "custom";
  sectionId: string;
}

export interface MergedPeriodCell {
  periodId: number;
  items: MergedSlotItem[];
  hasClash: boolean;
}

export interface MergedSpanBlock {
  startPeriod: number;
  endPeriod: number;
  span: number;
  items: MergedSlotItem[];
  hasClash: boolean;
}

export interface UserPreferences {
  coreSectionId: string;
  electiveSectionId: string; // "" for none
  theme: "dark" | "light";
  showP10: boolean;
}
