import { sampleData } from "./data/sampleData";
import { getDaysInMonth, dayOfWeek } from "./logic/dateUtils";
import { generateRoster } from "./logic/generator";
import { validate } from "./logic/validator";
import { DAY_NAMES } from "./data/schema";

const COLORS = { W: "#dfd", WO: "#ffe9a8", PH: "#fdd", L: "#cde", CO: "#e6d4f7" };
const SEV_COLOR = { error: "#c00", warning: "#b86e00", preference: "#556" };

export default function App() {
  const { employees, processes, assignments, brands, holidays, leaves } = sampleData;
  const days = getDaysInMonth(2026, 12);
  const { roster } = generateRoster({ employees, processes, assignments, holidays, leaves, days });
  const issues = validate({ roster, employees, processes, brands, assignments, holidays, leaves, days });
  const holidaySet = new Set(holidays.map((h) => h.date));

  const count = (s) => issues.filter((i) => i.severity === s).length;
  const cell = { border: "1px solid #ccc", padding: "2px 5px", textAlign: "center", fontSize: 11 };

  return (
    <div style={{ padding: 16, fontFamily: "sans-serif", textAlign: "left" }}>
      <h1>Roster: December 2026</h1>
      <p>
        <b style={{ color: SEV_COLOR.error }}>{count("error")} errors</b> |{" "}
        <b style={{ color: SEV_COLOR.warning }}>{count("warning")} warnings</b> |{" "}
        <b style={{ color: SEV_COLOR.preference }}>{count("preference")} preferences missed</b>
      </p>

      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cell}>Employee</th>
              {days.map((d) => (
                <th key={d} style={{ ...cell, background: holidaySet.has(d) ? "#fdd" : dayOfWeek(d) === 0 ? "#eef" : "#fff" }}>
                  {d.slice(8)}<br />{DAY_NAMES[dayOfWeek(d)]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <td style={{ ...cell, textAlign: "left", whiteSpace: "nowrap" }}>{e.name}</td>
                {days.map((d) => (
                  <td key={d} style={{ ...cell, background: COLORS[roster[e.id][d]] }}>{roster[e.id][d]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {["error", "warning"].map((sev) => (
        <div key={sev}>
          <h2 style={{ color: SEV_COLOR[sev] }}>{sev === "error" ? "Errors" : "Warnings"}</h2>
          {count(sev) === 0 && <p>None</p>}
          <ul>
            {issues.filter((i) => i.severity === sev).map((i, k) => (
              <li key={k} style={{ marginBottom: 6 }}>
                {i.message}
                <br />
                <i>{i.suggestion}</i>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}