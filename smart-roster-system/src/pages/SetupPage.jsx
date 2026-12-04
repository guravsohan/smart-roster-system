import { useState } from "react";
import { CALENDAR_LABELS, LEAVE_TYPES } from "../data/schema";

const box = { border: "1px solid #ccc", padding: 12, borderRadius: 6, marginBottom: 16 };
const inp = { padding: 4, marginRight: 6, marginBottom: 6 };
const th = { border: "1px solid #ccc", padding: "3px 8px", background: "#f3f3f3", textAlign: "left" };
const td = { border: "1px solid #ddd", padding: "3px 8px" };
const uid = (p) => `${p}_${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
const SECTIONS = ["employees", "processes", "assignments", "holidays", "leaves"];

export default function SetupPage({ data, setData }) {
  const { pods, employees, brands, processes, assignments, holidays, leaves } = data;
  const [section, setSection] = useState("employees");
  const [f, setF] = useState({});
  const g = (k, def) => f[k] ?? def;
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const set = (key, fn) => setData((d) => ({ ...d, [key]: fn(d[key]) }));

  const empName = (id) => employees.find((e) => e.id === id)?.name ?? "?";
  const procLabel = (id) => {
    const p = processes.find((x) => x.id === id);
    if (!p) return "?";
    return `${brands.find((b) => b.id === p.brandId)?.name} ${p.name}`;
  };

  const addEmployee = () => {
    const name = g("empName", "").trim();
    if (!name) return;
    set("employees", (l) => [
      ...l,
      { id: uid("emp"), name, podId: g("empPod", pods[0]?.id), weeklyOffsPerWeek: 1, preferredOffDays: [0], active: true },
    ]);
    setF({ ...f, empName: "" });
  };
  const delEmployee = (id) =>
    setData((d) => ({
      ...d,
      employees: d.employees.filter((e) => e.id !== id),
      assignments: d.assignments.filter((a) => a.employeeId !== id),
      leaves: d.leaves.filter((l) => l.employeeId !== id),
      pods: d.pods.map((p) => (p.leadId === id ? { ...p, leadId: null } : p)),
    }));

  const addBrand = () => {
    const name = g("brandName", "").trim();
    if (!name) return;
    set("brands", (l) => [...l, { id: uid("brand"), name }]);
    setF({ ...f, brandName: "" });
  };
  const addProcess = () => {
    const name = g("procName", "").trim();
    if (!name) return;
    set("processes", (l) => [
      ...l,
      {
        id: uid("proc"),
        brandId: g("procBrand", brands[0]?.id),
        name,
        calendarType: g("procCal", "NO_SUN_NO_HOLIDAY"),
        minStaff: Number(g("procMin", 1)),
        overrides: {},
      },
    ]);
    setF({ ...f, procName: "" });
  };
  const editProcess = (id, patch) => set("processes", (l) => l.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const delProcess = (id) =>
    setData((d) => ({
      ...d,
      processes: d.processes.filter((p) => p.id !== id),
      assignments: d.assignments.filter((a) => a.processId !== id),
    }));

  const addAssignment = () => {
    const employeeId = g("asgEmp", employees[0]?.id);
    const processId = g("asgProc", processes[0]?.id);
    if (assignments.some((a) => a.employeeId === employeeId && a.processId === processId)) return;
    set("assignments", (l) => [...l, { id: uid("asg"), employeeId, processId }]);
  };

  const addHoliday = () => {
    const date = g("holDate", "");
    if (!date) return;
    set("holidays", (l) => [...l, { date, name: g("holName", "Holiday") }]);
  };

  const addLeave = () => {
    const date = g("lvDate", "");
    if (!date) return;
    set("leaves", (l) => [
      ...l,
      { id: uid("lv"), employeeId: g("lvEmp", employees[0]?.id), date, type: g("lvType", LEAVE_TYPES.PLANNED) },
    ]);
  };

  return (
    <div style={{ textAlign: "left" }}>
      <div style={{ marginBottom: 12 }}>
        {SECTIONS.map((x) => (
          <button
            key={x}
            onClick={() => setSection(x)}
            style={{ marginRight: 6, padding: "4px 10px", fontWeight: section === x ? "bold" : "normal" }}
          >
            {x}
          </button>
        ))}
      </div>

      {section === "employees" && (
        <div style={box}>
          <h3>Add employee</h3>
          <input style={inp} placeholder="Name" value={g("empName", "")} onChange={s("empName")} />
          <select style={inp} value={g("empPod", pods[0]?.id)} onChange={s("empPod")}>
            {pods.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button onClick={addEmployee}>Add</button>
          <div style={{ maxHeight: 400, overflowY: "auto", marginTop: 8 }}>
            <table style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr><th style={th}>Name</th><th style={th}>Pod</th><th style={th}>Lead?</th><th style={th}></th></tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.id}>
                    <td style={td}>{e.name}</td>
                    <td style={td}>{pods.find((p) => p.id === e.podId)?.name}</td>
                    <td style={td}>{pods.some((p) => p.leadId === e.id) ? "Lead" : ""}</td>
                    <td style={td}><button onClick={() => delEmployee(e.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "processes" && (
        <div style={box}>
          <h3>Add brand</h3>
          <input style={inp} placeholder="Brand name" value={g("brandName", "")} onChange={s("brandName")} />
          <button onClick={addBrand}>Add brand</button>

          <h3>Add process</h3>
          <select style={inp} value={g("procBrand", brands[0]?.id)} onChange={s("procBrand")}>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <input style={inp} placeholder="Process (CS, ACC...)" value={g("procName", "")} onChange={s("procName")} />
          <select style={inp} value={g("procCal", "NO_SUN_NO_HOLIDAY")} onChange={s("procCal")}>
            {Object.entries(CALENDAR_LABELS).map(([k, l]) => (
              <option key={k} value={k}>{l}</option>
            ))}
          </select>
          <input style={{ ...inp, width: 50 }} type="number" min="1" value={g("procMin", 1)} onChange={s("procMin")} />
          <button onClick={addProcess}>Add process</button>

          <div style={{ maxHeight: 400, overflowY: "auto", marginTop: 8 }}>
            <table style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr><th style={th}>Process</th><th style={th}>Working rule</th><th style={th}>Min staff</th><th style={th}></th></tr>
              </thead>
              <tbody>
                {processes.map((p) => (
                  <tr key={p.id}>
                    <td style={td}>{procLabel(p.id)}</td>
                    <td style={td}>
                      <select value={p.calendarType} onChange={(e) => editProcess(p.id, { calendarType: e.target.value })}>
                        {Object.entries(CALENDAR_LABELS).map(([k, l]) => (
                          <option key={k} value={k}>{l}</option>
                        ))}
                      </select>
                    </td>
                    <td style={td}>
                      <input
                        type="number"
                        min="1"
                        style={{ width: 50 }}
                        value={p.minStaff}
                        onChange={(e) => editProcess(p.id, { minStaff: Number(e.target.value) })}
                      />
                    </td>
                    <td style={td}><button onClick={() => delProcess(p.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "assignments" && (
        <div style={box}>
          <h3>Assign employee to process</h3>
          <select style={inp} value={g("asgEmp", employees[0]?.id)} onChange={s("asgEmp")}>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <select style={inp} value={g("asgProc", processes[0]?.id)} onChange={s("asgProc")}>
            {processes.map((p) => (
              <option key={p.id} value={p.id}>{procLabel(p.id)}</option>
            ))}
          </select>
          <button onClick={addAssignment}>Assign</button>
          <div style={{ maxHeight: 400, overflowY: "auto", marginTop: 8 }}>
            <table style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr><th style={th}>Employee</th><th style={th}>Process</th><th style={th}></th></tr>
              </thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td style={td}>{empName(a.employeeId)}</td>
                    <td style={td}>{procLabel(a.processId)}</td>
                    <td style={td}>
                      <button onClick={() => set("assignments", (l) => l.filter((x) => x.id !== a.id))}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "holidays" && (
        <div style={box}>
          <h3>Add public holiday</h3>
          <input style={inp} type="date" value={g("holDate", "")} onChange={s("holDate")} />
          <input style={inp} placeholder="Name" value={g("holName", "")} onChange={s("holName")} />
          <button onClick={addHoliday}>Add</button>
          <ul>
            {[...holidays].sort((a, b) => a.date.localeCompare(b.date)).map((h) => (
              <li key={h.date}>
                {h.date} - {h.name}{" "}
                <button onClick={() => set("holidays", (l) => l.filter((x) => x.date !== h.date))}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {section === "leaves" && (
        <div style={box}>
          <h3>Add leave or comp-off</h3>
          <select style={inp} value={g("lvEmp", employees[0]?.id)} onChange={s("lvEmp")}>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <input style={inp} type="date" value={g("lvDate", "")} onChange={s("lvDate")} />
          <select style={inp} value={g("lvType", LEAVE_TYPES.PLANNED)} onChange={s("lvType")}>
            <option value={LEAVE_TYPES.PLANNED}>Planned leave</option>
            <option value={LEAVE_TYPES.COMP_OFF}>Comp-off</option>
          </select>
          <button onClick={addLeave}>Add</button>
          <ul>
            {[...leaves].sort((a, b) => a.date.localeCompare(b.date)).map((l) => (
              <li key={l.id}>
                {l.date} - {empName(l.employeeId)} ({l.type}){" "}
                <button onClick={() => set("leaves", (list) => list.filter((x) => x.id !== l.id))}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}