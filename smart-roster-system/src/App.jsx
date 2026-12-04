import { sampleData } from "./data/sampleData";
import { getDaysInMonth, dayOfWeek } from "./logic/dateUtils";
import { generateRoster } from "./logic/generator";
import { DAY_NAMES } from "./data/schema";

const COLORS = { W: "#dfd", WO: "#ffe9a8", PH: "#fdd", L: "#cde", CO: "#e6d4f7" };

export default function App() {
  const { employees, processes, assignments, brands, holidays, leaves } = sampleData;
  const days = getDaysInMonth(2026, 12);
  const result = generateRoster({ employees, processes, assignments, holidays, leaves, days });
  const holidaySet = new Set(holidays.map((h) => h.date));

  const cell = { border: "1px solid #ccc", padding: "2px 5px", textAlign: "center", fontSize: 11 };
  const procName = (id) => {
    const p = processes.find((x) => x.id === id);
    const b = brands.find((x) => x.id === p.brandId);
    return `${b.name} ${p.name}`;
  };
  const empName = (id) => employees.find((e) => e.id === id).name;

  return (
    <div style={{ padding: 16, fontFamily: "sans-serif", textAlign: "left" }}>
      <h1>Roster: December 2026</h1>
      <p>
        Coverage gaps: <b>{result.gaps.length}</b> | Weekly offs not placed:{" "}
        <b>{result.unplacedOffs.length}</b>
      </p>

      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cell}>Employee</th>
              {days.map((d) => (
                <th key={d} style={{ ...cell, background: holidaySet.has(d) ? "#fdd" : dayOfWeek(d) === 0 ? "#eef" : "#fff" }}>
                  {d.slice(8)}
                  <br />
                  {DAY_NAMES[dayOfWeek(d)]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <td style={{ ...cell, textAlign: "left", whiteSpace: "nowrap" }}>{e.name}</td>
                {days.map((d) => {
                  const s = result.roster[e.id][d];
                  return (
                    <td key={d} style={{ ...cell, background: COLORS[s] }}>
                      {s}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Coverage gaps</h2>
      {result.gaps.length === 0 && <p>None</p>}
      <ul>
        {result.gaps.map((g, i) => (
          <li key={i}>
            {g.date}: {procName(g.processId)} needs {g.need}, has {g.have}
          </li>
        ))}
      </ul>

      <h2>Weekly offs that could not be placed</h2>
      {result.unplacedOffs.length === 0 && <p>None</p>}
      <ul>
        {result.unplacedOffs.map((u, i) => (
          <li key={i}>
            {empName(u.employeeId)}: week of {u.week}, {u.missing} off missing
          </li>
        ))}
      </ul>
    </div>
  );
}