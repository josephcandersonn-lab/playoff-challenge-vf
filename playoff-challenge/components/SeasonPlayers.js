import Link from "next/link";
import ContenderTable from "./ContenderTable";

// Season points for every player on a team in the current playoff picture, with position, team and name filters.
export default function SeasonPlayers({ picture, title = "Playoff picture players" }) {
  if (!picture || !picture.teams.length) return null;
  return (<section id="season-players" className="season" aria-labelledby="sp-h">
    <h2 id="sp-h">{title}</h2>
    <p className="lede-dark">Regular-season points for players on teams that would make the playoffs today, using the pool&apos;s scoring. Filter by position or search to scout your picks, and select a player for his game log. <Link href="/bracket" prefetch={false}>See the bracket</Link></p>
    {picture.error && <p className="alert" role="alert">Stats update problem: {picture.error}</p>}
    {picture.progress?.remaining > 0 && <p className="status">Still loading box scores ({picture.gamesLoaded} games so far). Refresh in a minute for the rest.</p>}
    <ContenderTable rows={picture.rows} teams={picture.teams} initialTeam="ALL" />
    <p className="status">{picture.gamesLoaded} regular-season games scored. Coaches only score in the playoffs, so they aren&apos;t listed.</p>
  </section>);
}
