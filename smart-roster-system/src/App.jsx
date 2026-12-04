import { useState, useEffect } from "react";
import { loadData, saveData, resetData } from "./storage";
import RosterPage from "./pages/RosterPage";
import SetupPage from "./pages/SetupPage";

export default function App() {
  const [data, setData] = useState(loadData);
  const [tab, setTab] = useState("roster");

  useEffect(() => {
    saveData(data);
  }, [data]);

  const tabBtn = (id, label) => (
    <button
      onClick={() => setTab(id)}
      style={{ marginRight: 8, padding: "6px 14px", fontWeight: tab === id ? "bold" : "normal" }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ padding: 16, fontFamily: "sans-serif", textAlign: "left" }}>
      <h1>Smart Roster Management</h1>
      <div style={{ marginBottom: 16 }}>
        {tabBtn("roster", "Roster")}
        {tabBtn("setup", "Setup")}
        <button
          style={{ marginLeft: 24 }}
          onClick={() => {
            if (window.confirm("Reset all data to the sample data?")) setData(resetData());
          }}
        >
          Reset to sample data
        </button>
      </div>
      {tab === "roster" ? <RosterPage data={data} /> : <SetupPage data={data} setData={setData} />}
    </div>
  );
}