const COLOR = { error: "#c00", warning: "#b86e00", preference: "#556" };

function List({ items }) {
  if (items.length === 0) return <p>None</p>;
  return (
    <ul style={{ maxHeight: 280, overflowY: "auto" }}>
      {items.map((i, k) => (
        <li key={k} style={{ marginBottom: 6 }}>
          {i.message}
          <br />
          <i style={{ color: "#555" }}>{i.suggestion}</i>
        </li>
      ))}
    </ul>
  );
}

export default function IssuesPanel({ issues }) {
  const by = (s) => issues.filter((i) => i.severity === s);
  return (
    <div style={{ textAlign: "left" }}>
      <h3 style={{ color: COLOR.error }}>Errors ({by("error").length})</h3>
      <List items={by("error")} />
      <h3 style={{ color: COLOR.warning }}>Warnings ({by("warning").length})</h3>
      <List items={by("warning")} />
      <details>
        <summary style={{ color: COLOR.preference, cursor: "pointer" }}>
          Preferences not met ({by("preference").length})
        </summary>
        <List items={by("preference")} />
      </details>
    </div>
  );
}