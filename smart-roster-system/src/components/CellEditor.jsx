const OPTIONS = [
  ["W", "Working"],
  ["WO", "Weekly off"],
  ["L", "Leave"],
  ["CO", "Comp-off"],
  ["PH", "Public holiday"],
];

export default function CellEditor({ employeeName, date, current, onPick, onClear, onClose }) {
  return (
    <div
      style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
        background: "rgba(0,0,0,0.3)", display: "flex",
        alignItems: "center", justifyContent: "center", zIndex: 10,
      }}
      onClick={onClose}
    >
      <div
        style={{ background: "#fff", padding: 20, borderRadius: 8, minWidth: 260 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ marginTop: 0 }}>{employeeName}</h3>
        <p>{date} (now: <b>{current}</b>)</p>
        {OPTIONS.map(([code, label]) => (
          <button
            key={code}
            onClick={() => onPick(code)}
            style={{ display: "block", width: "100%", marginBottom: 6, padding: 6, fontWeight: current === code ? "bold" : "normal" }}
          >
            {code} - {label}
          </button>
        ))}
        <button onClick={onClear} style={{ display: "block", width: "100%", marginBottom: 6, padding: 6 }}>
          Undo my change (back to auto)
        </button>
        <button onClick={onClose} style={{ display: "block", width: "100%", padding: 6 }}>Close</button>
      </div>
    </div>
  );
}