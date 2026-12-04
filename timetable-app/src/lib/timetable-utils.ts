import * as XLSX from "xlsx";
import {
  DayName,
  MergedPeriodCell,
  MergedSlotItem,
  MergedSpanBlock,
  PeriodDef,
  SectionTimetable,
  TimetableDataset,
} from "@/types/timetable";

export const DAYS_ORDER: DayName[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function formatMinutes12h(totalMins: number): string {
  const h24 = Math.floor(totalMins / 60) % 24;
  const m = totalMins % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function formatCountdown(totalSeconds: number): string {
  if (totalSeconds <= 0) return "0s";
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${String(secs).padStart(2, "0")}s`;
  return `${secs}s`;
}

export function getJsDayName(date: Date): DayName | null {
  const idx = date.getDay(); // 0=Sun, 1=Mon..5=Fri, 6=Sat
  if (idx >= 1 && idx <= 5) return DAYS_ORDER[idx - 1];
  return null;
}

export function getMergedDayPeriods(
  day: DayName,
  periods: PeriodDef[],
  coreSection?: SectionTimetable | null,
  electiveSection?: SectionTimetable | null
): MergedPeriodCell[] {
  return periods.map((p) => {
    const key = String(p.id);
    const items: MergedSlotItem[] = [];
    const coreEntry = coreSection?.days?.[day]?.[key];
    const elecEntry = electiveSection?.days?.[day]?.[key];

    if (coreEntry) {
      items.push({
        entry: coreEntry,
        source: coreEntry.source ?? "core",
        sectionId: coreSection!.id,
      });
    }
    if (elecEntry) {
      items.push({
        entry: elecEntry,
        source: elecEntry.source ?? "elective",
        sectionId: electiveSection!.id,
      });
    }
    return {
      periodId: p.id,
      items,
      hasClash: items.filter((i) => !i.entry.cancelled).length > 1,
    };
  });
}

function slotSignature(cell: MergedPeriodCell): string {
  if (cell.items.length === 0) return "EMPTY";
  return cell.items
    .map(
      (i) =>
        `${i.source}|${i.sectionId}|${i.entry.subject}|${i.entry.room}|${i.entry.type}|${Boolean(i.entry.cancelled)}`
    )
    .join("||");
}

export function groupConsecutivePeriods(
  cells: MergedPeriodCell[]
): MergedSpanBlock[] {
  const blocks: MergedSpanBlock[] = [];
  for (const cell of cells) {
    const prev = blocks[blocks.length - 1];
    const sig = slotSignature(cell);
    if (
      prev &&
      sig !== "EMPTY" &&
      prev.endPeriod === cell.periodId - 1 &&
      slotSignature({
        periodId: prev.endPeriod,
        items: prev.items,
        hasClash: prev.hasClash,
      }) === sig
    ) {
      prev.endPeriod = cell.periodId;
      prev.span += 1;
    } else {
      blocks.push({
        startPeriod: cell.periodId,
        endPeriod: cell.periodId,
        span: 1,
        items: cell.items,
        hasClash: cell.hasClash,
      });
    }
  }
  return blocks;
}

export interface LiveStatus {
  day: DayName | null;
  currentPeriod: PeriodDef | null;
  currentBlock: MergedSpanBlock | null;
  currentProgressPct: number;
  secondsRemainingInCurrent: number;
  nextBlock: MergedSpanBlock | null;
  secondsUntilNext: number;
  todayBlocks: MergedSpanBlock[];
}

export function computeLiveStatus(
  nowDate: Date | null,
  periods: PeriodDef[],
  coreSection?: SectionTimetable | null,
  electiveSection?: SectionTimetable | null,
  simulatedDay?: DayName | null
): LiveStatus {
  if (!nowDate) {
    return {
      day: simulatedDay ?? null,
      currentPeriod: null,
      currentBlock: null,
      currentProgressPct: 0,
      secondsRemainingInCurrent: 0,
      nextBlock: null,
      secondsUntilNext: 0,
      todayBlocks: [],
    };
  }

  const day = simulatedDay ?? getJsDayName(nowDate);
  const nowSeconds =
    nowDate.getHours() * 3600 + nowDate.getMinutes() * 60 + nowDate.getSeconds();

  const currentPeriod =
    periods.find((p) => {
      const s = timeToMinutes(p.start) * 60;
      const e = timeToMinutes(p.end) * 60;
      return nowSeconds >= s && nowSeconds < e;
    }) ?? null;

  if (!day) {
    return {
      day: null,
      currentPeriod,
      currentBlock: null,
      currentProgressPct: 0,
      secondsRemainingInCurrent: 0,
      nextBlock: null,
      secondsUntilNext: 0,
      todayBlocks: [],
    };
  }

  const cells = getMergedDayPeriods(day, periods, coreSection, electiveSection);
  const blocks = groupConsecutivePeriods(cells).filter(
    (b) => b.items.length > 0 && b.items.some((i) => !i.entry.cancelled)
  );

  let currentBlock: MergedSpanBlock | null = null;
  let currentProgressPct = 0;
  let secondsRemainingInCurrent = 0;

  let nextBlock: MergedSpanBlock | null = null;
  let secondsUntilNext = 0;

  for (const block of blocks) {
    const startP = periods.find((p) => p.id === block.startPeriod);
    const endP = periods.find((p) => p.id === block.endPeriod);
    if (!startP || !endP) continue;
    const startSec = timeToMinutes(startP.start) * 60;
    const endSec = timeToMinutes(endP.end) * 60;

    if (nowSeconds >= startSec && nowSeconds < endSec) {
      currentBlock = block;
      const total = endSec - startSec;
      const elapsed = nowSeconds - startSec;
      currentProgressPct = Math.min(100, Math.max(0, (elapsed / total) * 100));
      secondsRemainingInCurrent = endSec - nowSeconds;
    } else if (nowSeconds < startSec && !nextBlock) {
      nextBlock = block;
      secondsUntilNext = startSec - nowSeconds;
    }
  }

  return {
    day,
    currentPeriod,
    currentBlock,
    currentProgressPct,
    secondsRemainingInCurrent,
    nextBlock,
    secondsUntilNext,
    todayBlocks: blocks,
  };
}

export function getAllRooms(dataset: TimetableDataset): string[] {
  const set = new Set<string>();
  for (const sec of dataset.sections) {
    for (const day of DAYS_ORDER) {
      const sched = sec.days[day] || {};
      for (const entry of Object.values(sched)) {
        if (entry?.room) set.add(entry.room);
      }
    }
  }
  return Array.from(set).sort();
}

export function findRoomAvailability(
  dataset: TimetableDataset,
  day: DayName,
  periodId: number
): { freeRooms: string[]; occupied: { room: string; section: string; subject: string }[] } {
  const allRooms = getAllRooms(dataset);
  const occupiedMap = new Map<string, { section: string; subject: string }>();

  for (const sec of dataset.sections) {
    const entry = sec.days[day]?.[String(periodId)];
    if (entry && entry.room && !entry.cancelled) {
      occupiedMap.set(entry.room, {
        section: sec.id,
        subject: entry.subject,
      });
    }
  }

  const freeRooms = allRooms.filter((r) => !occupiedMap.has(r));
  const occupied = Array.from(occupiedMap.entries())
    .map(([room, info]) => ({ room, ...info }))
    .sort((a, b) => a.room.localeCompare(b.room));

  return { freeRooms, occupied };
}

export interface ElectiveCompatibility {
  section: SectionTimetable;
  clashCount: number;
  clashSlots: { day: DayName; periodId: number; coreSub: string; elecSub: string }[];
}

export function analyzeElectiveCompatibility(
  dataset: TimetableDataset,
  coreSection: SectionTimetable | null
): ElectiveCompatibility[] {
  const electives = dataset.sections.filter((s) => s.category === "elective");
  return electives.map((elec) => {
    const clashSlots: {
      day: DayName;
      periodId: number;
      coreSub: string;
      elecSub: string;
    }[] = [];
    if (coreSection) {
      for (const day of DAYS_ORDER) {
        for (const p of dataset.periods) {
          const k = String(p.id);
          const c = coreSection.days[day]?.[k];
          const e = elec.days[day]?.[k];
          if (c && e && !c.cancelled && !e.cancelled) {
            clashSlots.push({
              day,
              periodId: p.id,
              coreSub: c.subject,
              elecSub: e.subject,
            });
          }
        }
      }
    }
    return {
      section: elec,
      clashCount: clashSlots.length,
      clashSlots,
    };
  });
}

export function parseTimetableWorkbook(
  arrayBuffer: ArrayBuffer,
  fileName: string
): TimetableDataset {
  const wb = XLSX.read(arrayBuffer, { type: "array" });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<string[]>(ws, {
    header: 1,
    defval: "",
  });

  const defaultPeriods: PeriodDef[] = [
    { id: 1, label: "P1", start: "08:00", end: "09:00", display: "8:00 AM - 9:00 AM" },
    { id: 2, label: "P2", start: "09:00", end: "10:00", display: "9:00 AM - 10:00 AM" },
    { id: 3, label: "P3", start: "10:00", end: "11:00", display: "10:00 AM - 11:00 AM" },
    { id: 4, label: "P4", start: "11:00", end: "12:00", display: "11:00 AM - 12:00 PM" },
    { id: 5, label: "P5", start: "12:00", end: "13:00", display: "12:00 PM - 1:00 PM" },
    { id: 6, label: "P6", start: "13:00", end: "14:00", display: "1:00 PM - 2:00 PM" },
    { id: 7, label: "P7", start: "14:00", end: "15:00", display: "2:00 PM - 3:00 PM" },
    { id: 8, label: "P8", start: "15:00", end: "16:00", display: "3:00 PM - 4:00 PM" },
    { id: 9, label: "P9", start: "16:00", end: "17:00", display: "4:00 PM - 5:00 PM" },
    { id: 10, label: "P10", start: "17:00", end: "18:00", display: "5:00 PM - 6:00 PM" },
  ];

  const sections: SectionTimetable[] = [];
  let currentSection: SectionTimetable | null = null;

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;
    const colA = String(row[0] ?? "").trim();
    const colB = String(row[1] ?? "").trim();

    if (colA.includes("|")) {
      const parts = colA.split("|").map((s) => s.trim());
      const semester = parts[0] || "Sem 6";
      const track = parts[1] || "General";
      const code = parts[2] || `SEC${sections.length + 1}`;
      currentSection = {
        id: code,
        semester,
        track,
        category: track.includes("-PE") ? "elective" : "core",
        courseGroupInfo: colB,
        days: {
          Monday: {},
          Tuesday: {},
          Wednesday: {},
          Thursday: {},
          Friday: {},
        },
      };
      sections.push(currentSection);
    } else if (currentSection && DAYS_ORDER.includes(colB as DayName)) {
      const day = colB as DayName;
      for (let pIdx = 1; pIdx <= 10; pIdx++) {
        const raw = String(row[pIdx + 1] ?? "").trim();
        if (raw) {
          const lines = raw
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
          const subject = lines[0] || raw;
          const room = lines[1] || "";
          const isLab = room.includes("(L)") || subject.endsWith("L");
          currentSection.days[day][String(pIdx)] = {
            subject,
            room,
            type: isLab ? "lab" : "lecture",
          };
        }
      }
    }
  }

  if (sections.length === 0) {
    throw new Error(
      "Could not detect any sections. Expected column A headers like 'Sem 6 | CS-S6 | CS1'."
    );
  }

  return {
    sourceFile: fileName,
    sheetName,
    generatedAt: new Date().toISOString(),
    periods: defaultPeriods,
    daysOfWeek: DAYS_ORDER,
    sections,
  };
}

export function exportSectionToIcs(
  periods: PeriodDef[],
  coreSection?: SectionTimetable | null,
  electiveSection?: SectionTimetable | null
): string {
  const dayOffsets: Record<DayName, number> = {
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
  };
  const rruleDay: Record<DayName, string> = {
    Monday: "MO",
    Tuesday: "TU",
    Wednesday: "WE",
    Thursday: "TH",
    Friday: "FR",
  };

  // Find next Monday as anchor
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMon = (1 - dayOfWeek + 7) % 7;
  const baseMonday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + diffToMon
  );

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Chronos6 Timetable Manager//EN",
    "CALSCALE:GREGORIAN",
  ];

  for (const day of DAYS_ORDER) {
    const cells = getMergedDayPeriods(day, periods, coreSection, electiveSection);
    const blocks = groupConsecutivePeriods(cells).filter((b) => b.items.length > 0);
    const offset = dayOffsets[day] - 1;
    const eventDate = new Date(
      baseMonday.getFullYear(),
      baseMonday.getMonth(),
      baseMonday.getDate() + offset
    );
    const ymd = `${eventDate.getFullYear()}${String(
      eventDate.getMonth() + 1
    ).padStart(2, "0")}${String(eventDate.getDate()).padStart(2, "0")}`;

    for (const block of blocks) {
      const startP = periods.find((p) => p.id === block.startPeriod);
      const endP = periods.find((p) => p.id === block.endPeriod);
      if (!startP || !endP) continue;
      const startH = startP.start.replace(":", "") + "00";
      const endH = endP.end.replace(":", "") + "00";

      for (const item of block.items) {
        if (item.entry.cancelled) continue;
        lines.push("BEGIN:VEVENT");
        lines.push(
          `UID:${ymd}-${block.startPeriod}-${item.sectionId}-${item.entry.subject}@chronos6`
        );
        lines.push(`DTSTART:${ymd}T${startH}`);
        lines.push(`DTEND:${ymd}T${endH}`);
        lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${rruleDay[day]}`);
        lines.push(
          `SUMMARY:${item.entry.subject} (${item.entry.type === "lab" ? "Lab" : "Lecture"})`
        );
        if (item.entry.room) lines.push(`LOCATION:${item.entry.room}`);
        lines.push(
          `DESCRIPTION:Section ${item.sectionId}${item.entry.notes ? " — " + item.entry.notes : ""}`
        );
        lines.push("END:VEVENT");
      }
    }
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
