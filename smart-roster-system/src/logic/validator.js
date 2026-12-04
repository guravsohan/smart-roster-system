import { STATUS, SEVERITY, DEFAULT_RULES } from "../data/schema";
import { buildDemand } from "./demand";
import { dayOfWeek, parseISO, toISO } from "./dateUtils";

const weekKey = (iso) => {
  const d = parseISO(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return toISO(d);
};

const OFF = [STATUS.WEEKLY_OFF, STATUS.LEAVE, STATUS.COMP_OFF, STATUS.HOLIDAY];

export function validate({ roster, employees, processes, brands, assignments, holidays, leaves, days }) {
  const issues = [];
  const demand = buildDemand(processes, days, holidays);
  const brandName = (id) => brands.find((b) => b.id === id).name;
  const procLabel = (p) => `${brandName(p.brandId)} ${p.name}`;
  const empById = Object.fromEntries(employees.map((e) => [e.id, e]));

  const add = (severity, type, date, message, suggestion, extra = {}) =>
    issues.push({ severity, type, date, message, suggestion, ...extra });

  // 1. Coverage: every process, every required day
  processes.forEach((p) => {
    const assigned = assignments
      .filter((a) => a.processId === p.id && roster[a.employeeId])
      .map((a) => a.employeeId);

    days.forEach((iso) => {
      const need = demand[p.id][iso];
      if (need === 0) return;

      if (assigned.length === 0) {
        add(SEVERITY.ERROR, "NO_ASSIGNEE", iso,
          `${procLabel(p)} needs ${need} on ${iso} but nobody is assigned to it.`,
          "Assign at least one employee to this process.",
          { processId: p.id, brandId: p.brandId });
        return;
      }

      const working = assigned.filter((id) => roster[id][iso] === STATUS.WORK);
      if (working.length >= need) return;

      const unavailable = assigned
        .filter((id) => roster[id][iso] !== STATUS.WORK)
        .map((id) => `${empById[id].name} (${roster[id][iso]})`)
        .join(", ");

      const backups = findBackups({ roster, employees, assignments, processes, demand, process: p, iso, assigned });
      const names = backups.slice(0, 3).map((b) => b.name).join(", ");

      add(SEVERITY.ERROR, "COVERAGE_GAP", iso,
        `${procLabel(p)} needs ${need} on ${iso} but has ${working.length}. Unavailable: ${unavailable}.`,
        backups.length
          ? `Possible backups: ${names}.`
          : "No free employee found. Needs a manual decision (hire, borrow from another pod, or change the rule).",
        { processId: p.id, brandId: p.brandId, need, have: working.length, backups });
    });
  });

  // 2. Overloaded: one person covering many processes across multiple brands on one day
  employees.forEach((e) => {
    if (!roster[e.id]) return;
    const procs = assignments.filter((a) => a.employeeId === e.id).map((a) => processes.find((p) => p.id === a.processId));
    const brandCount = new Set(procs.map((p) => p.brandId)).size;
    if (procs.length >= 5 || brandCount >= 3) {
      add(SEVERITY.WARNING, "OVERLOAD", null,
        `${e.name} handles ${procs.length} processes across ${brandCount} brands.`,
        "Consider spreading some processes to another employee.",
        { employeeId: e.id });
    }
  });

  // 3. Too many days in a row
  employees.forEach((e) => {
    if (!roster[e.id]) return;
    let run = 0;
    days.forEach((iso) => {
      run = roster[e.id][iso] === STATUS.WORK ? run + 1 : 0;
      if (run === DEFAULT_RULES.maxConsecutiveWorkDays + 1) {
        add(SEVERITY.WARNING, "CONSECUTIVE_DAYS", iso,
          `${e.name} works more than ${DEFAULT_RULES.maxConsecutiveWorkDays} days in a row up to ${iso}.`,
          "Give a weekly off or comp-off.", { employeeId: e.id });
      }
    });
  });

  // 4. Weekly offs missing in a full week
  const weeks = {};
  days.forEach((iso) => (weeks[weekKey(iso)] = [...(weeks[weekKey(iso)] || []), iso]));
  employees.forEach((e) => {
    if (!roster[e.id]) return;
    Object.entries(weeks).forEach(([wk, wd]) => {
      if (wd.length < 7) return;
      const offs = wd.filter((d) => OFF.includes(roster[e.id][d])).length;
      if (offs < e.weeklyOffsPerWeek) {
        add(SEVERITY.ERROR, "MISSING_WEEKLY_OFF", wk,
          `${e.name} has no weekly off in the week of ${wk}.`,
          "Needs a backup so the weekly off can be given without leaving a gap.",
          { employeeId: e.id });
      }
    });
  });

  // 5. Preferences not met (lowest priority)
  employees.forEach((e) => {
    if (!roster[e.id]) return;
    days.forEach((iso) => {
      if (roster[e.id][iso] === STATUS.WEEKLY_OFF && !e.preferredOffDays.includes(dayOfWeek(iso))) {
        add(SEVERITY.PREFERENCE, "PREFERENCE_MISSED", iso,
          `${e.name} has a weekly off on ${iso}, not on a preferred day.`,
          "Coverage came first. Swap only if coverage allows.", { employeeId: e.id });
      }
    });
  });

  return issues;
}

export function findBackups({ roster, employees, assignments, processes, demand, process, iso, assigned }) {
  const sameBrandProcs = processes.filter((p) => p.brandId === process.brandId).map((p) => p.id);
  const assignedSet = new Set(assigned);

  return employees
    .filter((e) => e.active && roster[e.id] && !assignedSet.has(e.id) && roster[e.id][iso] === STATUS.WORK)
    .map((e) => {
      const mine = assignments.filter((a) => a.employeeId === e.id).map((a) => a.processId);
      const spare = mine.every((pid) => demand[pid][iso] === 0 || countWorking(roster, assignments, pid, iso) > demand[pid][iso]);
      const sameBrand = mine.some((pid) => sameBrandProcs.includes(pid));
      const sameProcess = mine.includes(process.id);
      const score = (spare ? 0 : 100) + (sameBrand ? 0 : 10) + (sameProcess ? 0 : 5) + mine.length;
      return { id: e.id, name: e.name, podId: e.podId, spare, sameBrand, score };
    })
    .filter((c) => c.spare)
    .sort((a, b) => a.score - b.score);
}

function countWorking(roster, assignments, processId, iso) {
  return assignments.filter((a) => a.processId === processId && roster[a.employeeId] && roster[a.employeeId][iso] === STATUS.WORK).length;
}