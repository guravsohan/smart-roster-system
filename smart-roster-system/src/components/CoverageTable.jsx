import { buildDemand } from "../logic/demand";
import { STATUS } from "../data/schema";

const cell = { border: "1px solid #ccc", padding: "2px 5px", textAlign: "center", fontSize: 11 };
const sticky = { position: "sticky", left: 0, background: "#fff", textAlign: "left", whiteSpace: "nowrap" };

export default function CoverageTable({ processes, brands, assignments, roster, days, holidays }) {
  const demand = buildDemand(processes, days, holidays);
  const label = (p) => `${brands.find((b) => b.id === p.brandId)?.name} ${p.name}`;

  return (
    <div style={{ overflowX: "auto", marginBottom: 16 }}>
      <table style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ ...cell, ...sticky }}>Process (working / needed)</th>
            {days.map((d) => (
              <th key={d} style={cell}>{d.slice(8)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {processes.map((p) => (
            <tr key={p.id}>
              <td style={{ ...cell, ...sticky }}>{label(p)}</td>
              {days.map((d) => {
                const need = demand[p.id][d];
                const have = assignments.filter(
                  (a) => a.processId === p.id && roster[a.employeeId] && roster[a.employeeId][d] === STATUS.WORK
                ).length;
                if (need === 0) return <td key={d} style={{ ...cell, background: "#eee", color: "#999" }}>-</td>;
                const ok = have >= need;
                return (
                  <td key={d} style={{ ...cell, background: ok ? "#dff5df" : "#ffb3b3", fontWeight: ok ? "normal" : "bold" }}>
                    {have}/{need}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}