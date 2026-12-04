import { STATUS, LEAVE_TYPES } from "../data/schema";
import { dayOfWeek, parseISO, toISO } from "./dateUtils";
import { buildDemand } from "./demand";

const weekKey = (iso) => {
  const d = parseISO(iso);
  const diffToMonday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diffToMonday);
  return toISO(d);
};

export function generateRoster({ employees, processes, assignments, holidays, leaves, days }) {
  const demand = buildDemand(processes, days, holidays);
  const holidaySet = new Set(holidays.map((h) => h.date));
  const activeEmployees = employees.filter((e) => e.active);

  const empProcesses = {};
  activeEmployees.forEach((e) => (empProcesses[e.id] = []));
  assignments.forEach((a) => {
    if (empProcesses[a.employeeId]) empProcesses[a.employeeId].push(a.processId);
  });

  const roster = {};
  activeEmployees.forEach((e) => (roster[e.id] = {}));

  const leaveMap = {};
  leaves.forEach((l) => {
    leaveMap[`${l.employeeId}|${l.date}`] = l.type;
  });

  // 1. Fixed things: approved leave, comp-off, public holidays
  activeEmployees.forEach((e) => {
    days.forEach((iso) => {
      const lv = leaveMap[`${e.id}|${iso}`];
      if (lv === LEAVE_TYPES.COMP_OFF) {
        roster[e.id][iso] = STATUS.COMP_OFF;
      } else if (lv === LEAVE_TYPES.PLANNED) {
        roster[e.id][iso] = STATUS.LEAVE;
      } else if (holidaySet.has(iso)) {
        const needed = empProcesses[e.id].some((pid) => demand[pid][iso] > 0);
        roster[e.id][iso] = needed ? STATUS.WORK : STATUS.HOLIDAY;
      } else {
        roster[e.id][iso] = STATUS.WORK;
      }
    });
  });

  // 2. Coverage check for one date, given the current roster
  const shortfalls = (iso) => {
    const out = [];
    processes.forEach((p) => {
      const need = demand[p.id][iso];
      if (need === 0) return;
      const have = assignments.filter(
        (a) => a.processId === p.id && roster[a.employeeId] && roster[a.employeeId][iso] === STATUS.WORK
      ).length;
      if (have < need) out.push({ processId: p.id, need, have });
    });
    return out;
  };

  const canTakeOff = (empId, iso) => {
    roster[empId][iso] = STATUS.WEEKLY_OFF;
    const bad = shortfalls(iso).filter((s) =>
      empProcesses[empId].includes(s.processId)
    );
    roster[empId][iso] = STATUS.WORK;
    return bad.length === 0;
  };

  // 3. Weekly offs, week by week
  const weeks = {};
  days.forEach((iso) => {
    const k = weekKey(iso);
    (weeks[k] = weeks[k] || []).push(iso);
  });

  const unplacedOffs = [];
  const offCountByDay = {};
  days.forEach((d) => (offCountByDay[d] = 0));

  Object.entries(weeks).forEach(([wk, weekDays]) => {
    const fullWeek = weekDays.length === 7;
    activeEmployees.forEach((e) => {
      const target = fullWeek ? e.weeklyOffsPerWeek : 0;
      if (target === 0) return;

      const alreadyOff = weekDays.filter((d) =>
        [STATUS.WEEKLY_OFF, STATUS.LEAVE, STATUS.COMP_OFF, STATUS.HOLIDAY].includes(roster[e.id][d])
      ).length;
      if (alreadyOff >= target) return;

      let toPlace = target - alreadyOff;
      const candidates = weekDays
        .filter((d) => roster[e.id][d] === STATUS.WORK)
        .map((d) => {
          const preferred = e.preferredOffDays.includes(dayOfWeek(d)) ? 0 : 1;
          return { d, score: preferred * 100 + offCountByDay[d] };
        })
        .sort((a, b) => a.score - b.score);

      for (const c of candidates) {
        if (toPlace === 0) break;
        if (canTakeOff(e.id, c.d)) {
          roster[e.id][c.d] = STATUS.WEEKLY_OFF;
          offCountByDay[c.d]++;
          toPlace--;
        }
      }
      if (toPlace > 0) {
        unplacedOffs.push({ employeeId: e.id, week: wk, missing: toPlace });
      }
    });
  });

  // 4. Report coverage gaps that remain
  const gaps = [];
  days.forEach((iso) => {
    shortfalls(iso).forEach((s) => gaps.push({ ...s, date: iso }));
  });

  return { roster, demand, gaps, unplacedOffs };
}