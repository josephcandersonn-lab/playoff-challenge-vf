// The four playoff rounds drawn as a strip of field, filled in as each round finishes.
export default function RoundTracker({ rounds, champion }) {
  return (<div className="track" role="list" aria-label="Playoff rounds">
    {rounds.map((r, i) => {
      const state = r.done ? "done" : r.started ? "live" : "next";
      const text = r.done ? (i === 3 && champion ? `${champion} wins` : "Final") : r.started ? "In progress" : "Not started";
      return (<div key={r.name} role="listitem" className={`seg ${state}`} style={{ "--i": i }}>
        <span className="seg-name">{r.name}</span><span className="seg-state">{text}</span></div>);
    })}
    <div className="ticks" aria-hidden="true" />
  </div>);
}
