const COLOR = { error: "#c00", warning: "#b86e00", preference: "#556" };

function List({ items, onAssignBackup }) {
  if (items.length === 0) return <p>None</p>;
  return (
    <ul style={{ maxHeight: 320, overflowY: "auto" }}>
      {items.map((i, k) => (
        <li key={k} style={{ marginBottom: 8 }}>
          {i.message}
          <br />
          <i style={{ color: "#555" }}>{i.suggestion}</i>
          {i.type === "COVERAGE_GAP" && i.backups && i.backups.length > 0 && (
            <div style={{ marginTop: 4 }}>
              {i.backups.slice(0, 3).map((b) => (
                <button
                  key={b.id}
                  onClick={() => onAssignBackup(b, i)}
                  style={{ marginRight: 6, padding: "2px 8px", fontSize: 12 }}
                >
                  Assign backup: {b.name}
                </button>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function IssuesPanel({ issues, onAssignBackup }) {
  const by = (s) => issues.filter((i) => i.severity === s);
  return (
    <div style={{ textAlign: "left" }}>
      <h3 style={{ color: COLOR.error }}>Errors ({by("error").length})</h3>
      <List items={by("error")} onAssignBackup={onAssignBackup} />
      <h3 style={{ color: COLOR.warning }}>Warnings ({by("warning").length})</h3>
      <List items={by("warning")} onAssignBackup={onAssignBackup} />
      <details>
        <summary style={{ color: COLOR.preference, cursor: "pointer" }}>
          Preferences not met ({by("preference").length})
        </summary>
        <List items={by("preference")} onAssignBackup={onAssignBackup} />
      </details>
    </div>
  );
}