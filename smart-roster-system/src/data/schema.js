

export const CALENDAR_TYPES = {
  ALL_365: "ALL_365",
  EXCEPT_HOLIDAYS: "EXCEPT_HOLIDAYS",
  NO_SUN_NO_HOLIDAY: "NO_SUN_NO_HOLIDAY",
};

export const CALENDAR_LABELS = {
  ALL_365: "365 days (incl. Sundays & holidays)",
  EXCEPT_HOLIDAYS: "Daily except public holidays",
  NO_SUN_NO_HOLIDAY: "Mon-Sat, off on Sundays & holidays",
};

export const STATUS = {
  WORK: "W",
  WEEKLY_OFF: "WO",
  HOLIDAY: "PH",
  LEAVE: "L",
  COMP_OFF: "CO",
};

export const STATUS_LABELS = {
  W: "Working",
  WO: "Weekly off",
  PH: "Public holiday",
  L: "Leave",
  CO: "Comp-off",
};

export const LEAVE_TYPES = {
  PLANNED: "PLANNED",
  COMP_OFF: "COMP_OFF",
};

export const SEVERITY = {
  ERROR: "error",
  WARNING: "warning",
  PREFERENCE: "preference",
};

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const DEFAULT_RULES = {
  weeklyOffsPerWeek: 1,
  maxConsecutiveWorkDays: 6,
};