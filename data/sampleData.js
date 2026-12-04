import { CALENDAR_TYPES as C, LEAVE_TYPES } from "./schema";

const NO_SUN = C.NO_SUN_NO_HOLIDAY;
const ALL = C.ALL_365;
const EXC = C.EXCEPT_HOLIDAYS;

const POD_NAMES = ["Pod Alpha", "Pod Beta", "Pod Gamma", "Pod Delta"];

const BRAND_PLAN = [
  { name: "GlowSkin", pod: 1, processes: [["CS", NO_SUN, 1], ["ACC", NO_SUN, 1], ["NDR", NO_SUN, 1]], people: [["Aman Sharma", ["CS", "ACC", "NDR"]]] },
  { name: "Zestiva", pod: 1, processes: [["CS", ALL, 1], ["ACC", NO_SUN, 1]], people: [["Riya Kapoor", ["CS", "ACC"]]] },
  { name: "NutriNest", pod: 1, processes: [["CS", NO_SUN, 1], ["Retention", NO_SUN, 1]], people: [["Vikram Rao", ["CS", "Retention"]]] },
  { name: "PetPals", pod: 1, processes: [["CS", NO_SUN, 1], ["ACC", NO_SUN, 1]], people: [["Sneha Iyer", ["CS", "ACC"]]] },
  { name: "LumaWear", pod: 1, processes: [["CS", NO_SUN, 1]], people: [["Rohan Mehta", ["CS"]]] },

  { name: "Brewbee", pod: 2, processes: [["CS", NO_SUN, 1], ["NDR", NO_SUN, 1]], people: [["Priya Nair", ["CS", "NDR"]]] },
  { name: "KidoKart", pod: 2, processes: [["CS", NO_SUN, 1], ["ACC", NO_SUN, 1], ["Retention", NO_SUN, 1]], people: [["Arjun Verma", ["CS", "ACC", "Retention"]]] },
  { name: "Herbivo", pod: 2, processes: [["CS", NO_SUN, 1]], people: [["Kavita Joshi", ["CS"]]] },
  { name: "SilkRoute", pod: 2, processes: [["CS", NO_SUN, 1], ["NDR", NO_SUN, 1]], people: [["Manish Patil", ["CS", "NDR"]]] },
  { name: "Zenbloom", pod: 2, processes: [["CS", NO_SUN, 1], ["ACC", NO_SUN, 1]], people: [["Anjali Desai", ["CS", "ACC"]]] },

  { name: "Urbanleaf", pod: 3, processes: [["CS", NO_SUN, 1], ["ACC", NO_SUN, 1], ["NDR", NO_SUN, 1]], people: [["Sanjay Kulkarni", ["CS", "ACC", "NDR"]]] },
  { name: "Moonpetal", pod: 3, processes: [["CS", NO_SUN, 1]], people: [["Divya Menon", ["CS"]]] },
  { name: "TechTonic", pod: 3, processes: [["CS", NO_SUN, 1], ["Retention", NO_SUN, 1]], people: [["Harsh Gupta", ["CS", "Retention"]]] },
  { name: "Snackify", pod: 3, processes: [["CS", NO_SUN, 1], ["ACC", NO_SUN, 1]], people: [["Pooja Reddy", ["CS", "ACC"]]] },
  { name: "Craftora", pod: 3, processes: [["CS", NO_SUN, 1], ["NDR", NO_SUN, 1]], people: [["Nikhil Bhatt", ["CS", "NDR"]]] },

  { name: "Aquaglow", pod: 4, processes: [["CS", NO_SUN, 1], ["ACC", NO_SUN, 1]], people: [["Shreya Singh", ["CS", "ACC"]]] },
  { name: "FreshNest", pod: 4, processes: [["CS", NO_SUN, 1], ["NDR", NO_SUN, 1]], people: [["Tanvi Shah", ["CS", "NDR"]]] },
  { name: "BoltGear", pod: 4, processes: [["CS", NO_SUN, 1]], people: [["Yash Malhotra", ["CS"]]] },
  { name: "Velvetique", pod: 4, processes: [["CS", NO_SUN, 1], ["ACC", NO_SUN, 1], ["Retention", NO_SUN, 1]], people: [["Ritika Das", ["CS", "ACC", "Retention"]]] },
  { name: "Wanderly", pod: 4, processes: [["CS", NO_SUN, 1], ["NDR", NO_SUN, 1]], people: [["Kunal Chopra", ["CS", "NDR"]]] },

  { name: "FitFuel", pod: 1, processes: [["CS", ALL, 1, { "2026-12-31": 2 }], ["ACC", NO_SUN, 1]],
    people: [["Karan Malik", ["CS"]], ["Meera Pillai", ["CS"]], ["Dev Saxena", ["ACC"]]] },
  { name: "PureHome", pod: 2, processes: [["CS", EXC, 1], ["ACC", NO_SUN, 1], ["NDR", NO_SUN, 1]],
    people: [["Neha Bansal", ["CS"]], ["Rahul Khanna", ["CS"]], ["Isha Agarwal", ["ACC", "NDR"]]] },
  { name: "BeautyBox", pod: 3, processes: [["CS", ALL, 2], ["ACC", NO_SUN, 1], ["Retention", NO_SUN, 1]],
    people: [["Sana Qureshi", ["CS"]], ["Lakshmi Rao", ["CS"]], ["Tarun Jain", ["CS", "ACC", "Retention"]]] },
  { name: "TrendNest", pod: 4, processes: [["CS", ALL, 1], ["ACC", NO_SUN, 1]],
    people: [["Mohit Arora", ["CS", "ACC"]], ["Nisha Thakur", ["CS"]]] },
  { name: "UrbanCart", pod: 1, processes: [["CS", EXC, 1], ["NDR", ALL, 1]],
    people: [["Gaurav Sinha", ["CS", "NDR"]], ["Farah Khan", ["CS", "NDR"]]] },
];

const CROSS_ASSIGNMENTS = [["Meera Pillai", "PureHome", "NDR"]];

const HOLIDAYS = [
  { date: "2026-12-25", name: "Christmas" },
  { date: "2027-01-01", name: "New Year's Day" },
  { date: "2027-01-14", name: "Makar Sankranti" },
  { date: "2027-01-26", name: "Republic Day" },
];

const LEAVE_PLAN = [
  ["Karan Malik", "2026-12-09", LEAVE_TYPES.PLANNED],
  ["Rahul Khanna", "2026-12-15", LEAVE_TYPES.PLANNED],
  ["Sana Qureshi", "2026-12-22", LEAVE_TYPES.PLANNED],
  ["Nisha Thakur", "2026-12-28", LEAVE_TYPES.COMP_OFF],
  ["Farah Khan", "2026-12-31", LEAVE_TYPES.PLANNED],
];

const PREF_CYCLE = [[0], [6], [2], [3], [1], [4]];

const pods = POD_NAMES.map((name, i) => ({ id: `pod_${i + 1}`, name, leadId: null }));
const brands = [];
const processes = [];
const employees = [];
const assignments = [];
const empByName = {};
const procByKey = {};
let procN = 0, empN = 0, asgN = 0;

const addAssignment = (employeeId, processId) =>
  assignments.push({ id: `asg_${++asgN}`, employeeId, processId });

BRAND_PLAN.forEach((b, bi) => {
  const brandId = `brand_${bi + 1}`;
  brands.push({ id: brandId, name: b.name });

  b.processes.forEach(([pname, calendarType, minStaff, overrides]) => {
    const id = `proc_${++procN}`;
    processes.push({ id, brandId, name: pname, calendarType, minStaff, overrides: overrides || {} });
    procByKey[`${b.name}|${pname}`] = id;
  });

  b.people.forEach(([ename, pnames]) => {
    const id = `emp_${String(++empN).padStart(2, "0")}`;
    const podId = `pod_${b.pod}`;
    employees.push({
      id, name: ename, podId,
      weeklyOffsPerWeek: 1,
      preferredOffDays: PREF_CYCLE[empN % PREF_CYCLE.length],
      active: true,
    });
    empByName[ename] = id;
    const pod = pods.find((p) => p.id === podId);
    if (!pod.leadId) pod.leadId = id;
    pnames.forEach((p) => addAssignment(id, procByKey[`${b.name}|${p}`]));
  });
});

CROSS_ASSIGNMENTS.forEach(([ename, bname, pname]) =>
  addAssignment(empByName[ename], procByKey[`${bname}|${pname}`])
);

const leaves = LEAVE_PLAN.map(([ename, date, type], i) => ({
  id: `lv_${i + 1}`, employeeId: empByName[ename], date, type,
}));

export const sampleData = {
  pods, employees, brands, processes, assignments,
  holidays: HOLIDAYS, leaves,
};