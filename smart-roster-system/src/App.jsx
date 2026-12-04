import { sampleData } from "./data/sampleData";
import { getDaysInMonth, dayOfWeek } from "./logic/dateUtils";
import { buildDemand } from "./logic/demand";
import { DAY_NAMES } from "./data/schema";

export default function App() {
  const { brands, processes, holidays } = sampleData;
  const days = getDaysInMonth(2026, 12);
  const demand = buildDemand(processes, days, holidays);
  const holidaySet = new Set(holidays.map((h) => h.date));

  const cell = { border: "1px solid #ccc", padding: "2px 6px", textAlign: "center", fontSize: 12 };

  return (
    <div style={{ padding: 16, fontFamily: "sans-serif", textAlign: "left", overflowX: "auto" }}>
      <h1>Demand check: December 2026</h1>
      <p>Number = people needed that day. 0 = process closed.</p>
      <table style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={cell}>Process</th>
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
          {processes.slice(0, 12).map((p) => {
            const brand = brands.find((b) => b.id === p.brandId);
            return (
              <tr key={p.id}>
                <td style={{ ...cell, textAlign: "left", whiteSpace: "nowrap" }}>{brand.name} {p.name}</td>
                {days.map((d) => (
                  <td key={d} style={{ ...cell, background: demand[p.id][d] === 0 ? "#eee" : "#dfd" }}>
                    {demand[p.id][d]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}