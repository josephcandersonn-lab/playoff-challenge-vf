import { SLOTS } from "../../data/season";
export const metadata = { title: "Rules" };

const Row = ({ k, v }) => (<div className="kv"><span>{k}</span><b>{v}</b></div>);

export default function Rules() {
  return (<>
    <section className="pagehead"><div className="wrap"><h1>Rules and scoring</h1>
      <p className="lede">Every point is calculated automatically from ESPN box scores. Nobody enters scores by hand.</p></div></section>
    <div className="wrap board-wrap rules">
      <section className="panel"><h2>Your roster</h2>
        <p>Ten picks: {SLOTS.map(s => s[0]).join(", ")}. Flex spots can be a running back, receiver or tight end.</p>
        <p>No more than two players from any one team, and the kicker and coach count toward that limit. The entry form blocks a third player from the same team, so every submitted roster is valid.</p>
        <p>Entries lock at the first kickoff and can&apos;t be changed after you submit. A player scores until his team is eliminated.</p></section>
      <section className="panel"><h2>Passing</h2>
        <Row k="Passing yard" v="0.04" /><Row k="Passing touchdown" v="4" /><Row k="Interception" v="−2" /></section>
      <section className="panel"><h2>Rushing and receiving</h2>
        <Row k="Rushing or receiving yard" v="0.1" /><Row k="Rushing or receiving touchdown" v="6" /><Row k="Reception" v="1" /><Row k="Tight end reception" v="1.75" /><Row k="Tight end receiving yard" v="0.15" /><Row k="Fumble lost" v="−1" /><Row k="Two-point conversion, to the scorer" v="2" /></section>
      <section className="panel"><h2>Kickers</h2>
        <Row k="Extra point" v="1" /><Row k="Field goal" v="3" /><Row k="Missed field goal" v="−2" /><Row k="Field goal of 50+ yards, bonus" v="2" /></section>
      <section className="panel"><h2>Coaches</h2>
        <Row k="Win as the higher seed" v="3" /><Row k="Win as the lower seed" v="5" /><Row k="Loss as the higher seed" v="−2" /><Row k="Super Bowl win (no seeding)" v="10" />
        <p className="note">The Super Bowl win is 5 for the win plus a 5 bonus.</p></section>
    </div>
  </>);
}
