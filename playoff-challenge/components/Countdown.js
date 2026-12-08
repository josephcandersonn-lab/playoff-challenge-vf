"use client";
import { useEffect, useState } from "react";

const parts = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; };

export default function Countdown({ target }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = target - now, over = left <= 0, p = parts(left);
  if (over) return <div className="count-over">The first playoff game has kicked off. Entries are closed.</div>;
  return (<div className="countdown" role="timer" aria-label="Time until the first playoff game">
    {["Days", "Hours", "Minutes", "Seconds"].map((l, i) => (<div key={l} className="cd-unit"><span suppressHydrationWarning>{String(p[i]).padStart(2, "0")}</span><small>{l}</small></div>))}
  </div>);
}
