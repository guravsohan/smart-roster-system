import { useMemo, useState } from "react";
import { getDaysInMonth } from "../logic/dateUtils";
import { generateRoster } from "../logic/generator";
import { validate } from "../logic/validator";
import RosterGrid from "../components/RosterGrid";
import CoverageTable from "../components/CoverageTable";
import IssuesPanel from "../components/IssuesPanel";
import CellEditor from "../components/CellEditor";

const VIEWS = [
  ["company", "Company"],
  ["pod", "Pod"],
  ["brand", "Brand"],
  ["process", "Process"],
  ["employee", "Employee"],
];

export default function RosterPage({ data }) {
  const { pods, employees, brands, processes, holidays, leaves } = data;
  const [month, setMonth] = useState("2026-12");
  const [view, setView] = useState("company");
  const [filterId, setFilterId] = useState("");
  const [overrides, setOverrides] = useState({});
  const [backups, setBackups] = useState([]);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");

  const assignments = useMemo(() => [...data.assignments, ...backups], [data, backups]);

  const [year, m] = month.split("-").map(Number);
  const days = useMemo(() => getDaysInMonth(year, m), [year, m]);

  const { roster } = useMemo(
    () => generateRoster({ employees, processes, assignments, holidays, leaves, days, overrides }),
    [data, assignments, days, overrides]
  );
  const issues = useMemo(
    () => validate({ roster, employees, processes, brands, assignments, holidays, leaves, days }),
    [data, assignments, roster, days]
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

  const setCell = (empId, iso, status) => {
    setOverrides((o) => ({ ...o, [`${empId}|${iso}`]: status }));
    setNotice("");
  };
  const clearCell = (empId, iso) => {
    setOverrides((o) => {
      const copy = { ...o };
      delete copy[`${empId}|${iso}`];
      return copy;
    });
  };

  const assignBackup = (backup, issue) => {
    const already = assignments.some((a) => a.employeeId === backup.id && a.processId === issue.processId);
    if (!already) {
      setBackups((b) => [...b, { id: `bk_${Date.now()}`, employeeId: backup.id, processId: issue.processId }]);
    }
    setNotice(`${backup.name} is now backup for ${issue.message.split(" needs")[0]}.`);
  };

  const clearAll = () => {
    setOverrides({});
    setBackups([]);
    setNotice("");
  };

  const count = (s) => shownIssues.filter((i) => i.severity === s).length;
  const changes = Object.keys(overrides).length + backups.length;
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
        {changes > 0 && <button onClick={clearAll}>Clear all manual changes ({changes})</button>}
      </div>

      <p>
        <b style={{ color: "#c00" }}>{count("error")} errors</b> |{" "}
        <b style={{ color: "#b86e00" }}>{count("warning")} warnings</b> |{" "}
        <b style={{ color: "#556" }}>{count("preference")} preferences missed</b>
      </p>
      {notice && <p style={{ background: "#dff5df", padding: 8 }}>{notice}</p>}
      <p style={{ fontSize: 12 }}>
        W = working, WO = weekly off, PH = public holiday, L = leave, CO = comp-off. Click any cell to edit it.
        Blue border = manual change.
      </p>

      <h3>Who is working</h3>
      <RosterGrid
        employees={shownEmployees}
        roster={roster}
        days={days}
        holidays={holidays}
        worksOn={worksOn}
        overrides={overrides}
        onCellClick={(e, d) => setEditing({ emp: e, date: d })}
      />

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
      <IssuesPanel issues={shownIssues} onAssignBackup={assignBackup} />

      {editing && (
        <CellEditor
          employeeName={editing.emp.name}
          date={editing.date}
          current={roster[editing.emp.id][editing.date]}
          onPick={(code) => {
            setCell(editing.emp.id, editing.date, code);
            setEditing(null);
          }}
          onClear={() => {
            clearCell(editing.emp.id, editing.date);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}