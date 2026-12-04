import { useMemo, useState } from "react";
import { getDaysInMonth } from "../logic/dateUtils";
import { generateRoster } from "../logic/generator";
import { validate } from "../logic/validator";
import RosterGrid from "../components/RosterGrid";
import CoverageTable from "../components/CoverageTable";
import IssuesPanel from "../components/IssuesPanel";

const VIEWS = [
  ["company", "Company"],
  ["pod", "Pod"],
  ["brand", "Brand"],
  ["process", "Process"],
  ["employee", "Employee"],
];

export default function RosterPage({ data }) {
  const { pods, employees, brands, processes, assignments, holidays, leaves } = data;
  const [month, setMonth] = useState("2026-12");
  const [view, setView] = useState("company");
  const [filterId, setFilterId] = useState("");

  const [year, m] = month.split("-").map(Number);
  const days = useMemo(() => getDaysInMonth(year, m), [year, m]);

  const { roster } = useMemo(
    () => generateRoster({ employees, processes, assignments, holidays, leaves, days }),
    [data, days]
  );
  const issues = useMemo(
    () => validate({ roster, employees, processes, brands, assignments, holidays, leaves, days }),
    [data, roster, days]
  );

  const procLabel = (p) => `${brands.find((b) => b.id === p.brandId)?.name} ${p.name}`;
  const options =
    {
      pod: pods,
      brand: brands,
      process: processes.map((p) => ({ id: p.id, name: procLabel(p) })),
      employee: employees,
    }[view] || [];
  const fid = options.find((o) => o.id === filterId) ? filterId : options[0]?.id;

  const asgOf = (pid) => assignments.filter((a) => a.processId === pid).map((a) => a.employeeId);
  const procsOfEmps = (ids) => [...new Set(assignments.filter((a) => ids.includes(a.employeeId)).map((a) => a.processId))];

  let procIds, empIds;
  if (view === "company") {
    procIds = processes.map((p) => p.id);
    empIds = employees.map((e) => e.id);
  } else if (view === "pod") {
    empIds = employees.filter((e) => e.podId === fid).map((e) => e.id);
    procIds = procsOfEmps(empIds);
  } else if (view === "brand") {
    procIds = processes.filter((p) => p.brandId === fid).map((p) => p.id);
    empIds = [...new Set(procIds.flatMap(asgOf))];
  } else if (view === "process") {
    procIds = [fid];
    empIds = asgOf(fid);
  } else {
    empIds = [fid];
    procIds = procsOfEmps(empIds);
  }

  const shownEmployees = employees.filter((e) => empIds.includes(e.id) && roster[e.id]);
  const shownProcesses = processes.filter((p) => procIds.includes(p.id));
  const shownIssues =
    view === "company"
      ? issues
      : issues.filter(
          (i) => (i.processId && procIds.includes(i.processId)) || (i.employeeId && empIds.includes(i.employeeId))
        );

  const worksOn = (empId) => {
    const pids = assignments.filter((a) => a.employeeId === empId).map((a) => a.processId);
    const names = pids.map((pid) => {
      const p = processes.find((x) => x.id === pid);
      return brands.find((b) => b.id === p?.brandId)?.name;
    });
    return [...new Set(names)].join(", ");
  };

  const count = (s) => shownIssues.filter((i) => i.severity === s).length;
  const sel = { padding: 4, marginRight: 12 };

  return (
    <div style={{ textAlign: "left" }}>
      <div style={{ marginBottom: 12 }}>
        <label>Month: </label>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={sel} />
        <label>View: </label>
        <select value={view} onChange={(e) => setView(e.target.value)} style={sel}>
          {VIEWS.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        {view !== "company" && (
          <select value={fid} onChange={(e) => setFilterId(e.target.value)} style={sel}>
            {options.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        )}
      </div>

      <p>
        <b style={{ color: "#c00" }}>{count("error")} errors</b> |{" "}
        <b style={{ color: "#b86e00" }}>{count("warning")} warnings</b> |{" "}
        <b style={{ color: "#556" }}>{count("preference")} preferences missed</b>
      </p>
      <p style={{ fontSize: 12 }}>
        W = working, WO = weekly off, PH = public holiday, L = leave, CO = comp-off
      </p>

      <h3>Who is working</h3>
      <RosterGrid employees={shownEmployees} roster={roster} days={days} holidays={holidays} worksOn={worksOn} />

      <h3>Coverage (working / needed). Red = gap</h3>
      <CoverageTable
        processes={shownProcesses}
        brands={brands}
        assignments={assignments}
        roster={roster}
        days={days}
        holidays={holidays}
      />

      <h3>Issues</h3>
      <IssuesPanel issues={shownIssues} />
    </div>
  );
}