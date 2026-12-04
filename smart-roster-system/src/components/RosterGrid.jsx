import { dayOfWeek } from "../logic/dateUtils";
import { DAY_NAMES } from "../data/schema";

const COLORS = { W: "#dff5df", WO: "#ffe9a8", PH: "#fdd", L: "#cfe0f5", CO: "#e6d4f7" };
const cell = { border: "1px solid #ccc", padding: "2px 5px", textAlign: "center", fontSize: 11 };
const sticky = { position: "sticky", left: 0, background: "#fff", textAlign: "left", whiteSpace: "nowrap" };

export default function RosterGrid({ employees, roster, days, holidays, worksOn }) {
  const holidaySet = new Set(holidays.map((h) => h.date));
  return (
    <div style={{ overflowX: "auto", marginBottom: 16 }}>
      <table style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ ...cell, ...sticky }}>Employee</th>
            <th style={cell}>Works on</th>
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
              <td style={{ ...cell, ...sticky }}>{e.name}</td>
              <td style={{ ...cell, textAlign: "left", whiteSpace: "nowrap", color: "#555" }}>{worksOn(e.id)}</td>
              {days.map((d) => (
                <td key={d} style={{ ...cell, background: COLORS[roster[e.id][d]] }}>
                  {roster[e.id][d]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}