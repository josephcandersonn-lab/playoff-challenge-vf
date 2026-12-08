import Link from "next/link";
import TeamBadge from "./TeamBadge";

const Side = ({ t }) => t
  ? (<Link href={`/contenders?team=${t.team}`} prefetch={false} className="bt"><span className="bseed">{t.seed}</span><TeamBadge team={t.team} /><span className="bname"><b>{t.name}</b><small>{t.w}-{t.l}{t.t ? `-${t.t}` : ""}</small></span></Link>)
  : <div className="bt tbd"><span className="bseed" /><span className="bname"><small>To be decided</small></span></div>;

const Game = ({ a, b }) => <div className="game"><Side t={a} /><Side t={b} /></div>;
const Note = ({ children }) => <div className="game note">{children}</div>;

// One conference: Wild Card matchups by seed, then the rounds that depend on who wins.
export default function Bracket({ conf, teams }) {
  const s = n => teams.find(t => t.seed === n);
  return (<section className="conf" aria-label={`${conf} playoff bracket`}>
    <h2>{conf}</h2>
    <div className="cols">
      <div className="col"><h3>Wild Card</h3>
        <Game a={s(2)} b={s(7)} /><Game a={s(3)} b={s(6)} /><Game a={s(4)} b={s(5)} />
        <p className="bye">{s(1) ? <>No. 1 seed <b>{s(1).name}</b> has a first-round bye.</> : "No. 1 seed has a first-round bye."}</p></div>
      <div className="col"><h3>Divisional</h3>
        <Note>No. 1 seed plays the lowest remaining seed</Note><Note>The other two winners play each other</Note></div>
      <div className="col"><h3>{conf} Championship</h3><Note>Divisional winners meet. The higher seed hosts.</Note></div>
    </div>
  </section>);
}
