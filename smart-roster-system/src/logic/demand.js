import { CALENDAR_TYPES } from "../data/schema";
import { dayOfWeek } from "./dateUtils";

export const isRequiredDay = (process, iso, holidaySet) => {
  const isHoliday = holidaySet.has(iso);
  const isSunday = dayOfWeek(iso) === 0;

  switch (process.calendarType) {
    case CALENDAR_TYPES.ALL_365:
      return true;
    case CALENDAR_TYPES.EXCEPT_HOLIDAYS:
      return !isHoliday;
    case CALENDAR_TYPES.NO_SUN_NO_HOLIDAY:
      return !isHoliday && !isSunday;
    default:
      return true;
  }
};

export const requiredStaff = (process, iso, holidaySet) => {
  if (!isRequiredDay(process, iso, holidaySet)) return 0;
  if (process.overrides && process.overrides[iso] !== undefined) {
    return process.overrides[iso];
  }
  return process.minStaff;
};

export const buildDemand = (processes, days, holidays) => {
  const holidaySet = new Set(holidays.map((h) => h.date));
  const demand = {};
  processes.forEach((p) => {
    demand[p.id] = {};
    days.forEach((iso) => {
      demand[p.id][iso] = requiredStaff(p, iso, holidaySet);
    });
  });
  return demand;
};