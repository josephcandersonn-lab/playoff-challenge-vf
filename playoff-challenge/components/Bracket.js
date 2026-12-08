import Link from "next/link";
import TeamBadge from "./TeamBadge";

const Slot = ({ t, label }) => t
  ? (<Link href={`/contenders?team=${t.team}`} prefetch={false} className="slot-t"><span className="bseed">{t.seed}</span><TeamBadge team={t.team} /><span className="bname"><b>{t.name}</b><small>{t.w}-{t.l}{t.t ? `-${t.t}` : ""}</small></span></Link>)
  : <div className="slot-t tbd"><span className="bseed" /><span className="bname"><small>{label}</small></span></div>;

const Game = ({ cls, a, b, la, lb }) => <div className={`bgame ${cls}`}><Slot t={a} label={la} /><Slot t={b} label={lb} /></div>;

// One conference as a left-to-right bracket. Lines show which games feed the next round.
export default function Bracket({ conf, teams }) {
  const s = n => teams.find(t => t.seed === n);
  return (<section className="conf" aria-label={`${conf} playoff bracket`}>
    <div className="conf-head"><h2>{conf}</h2>
      {s(1) && <p className="oneseed"><span className="flag">No. 1 seed</span> <b>{s(1).name}</b> ({s(1).w}-{s(1).l}{s(1).t ? `-${s(1).t}` : ""}), first-round bye</p>}</div>
    <div className="bscroll"><div className="bgrid">
      <h3 style={{ gridColumn: 1, gridRow: 1 }}>Wild Card</h3><h3 style={{ gridColumn: 3, gridRow: 1 }}>Divisional</h3><h3 style={{ gridColumn: 5, gridRow: 1 }}>{conf} Championship</h3>
      <div className="bye" style={{ gridColumn: 1, gridRow: "2 / 4" }}>First-round bye for the No. 1 seed</div>
      <Game cls="w1" a={s(2)} b={s(7)} /><Game cls="w2" a={s(3)} b={s(6)} /><Game cls="w3" a={s(4)} b={s(5)} />
      <div className="link l1" /><div className="link l2" /><div className="link l3" />
      <Game cls="dA" a={s(1)} la="No. 1 seed" lb="Lowest remaining seed" />
      <Game cls="dB" la="Highest remaining seed" lb="Middle remaining seed" />
      <Game cls="cc" la="Winner of the top game" lb="Winner of the bottom game" />
    </div></div>
  </section>);
}
