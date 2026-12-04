import "./globals.css";
export const metadata = { title: "Playoff Challenge" };
export default function RootLayout({ children }) {
  return (<html lang="en"><body><div className="wrap"><h1>🏈 Playoff Challenge</h1>
    <nav><a href="/">Leaderboard</a><a href="/enter">Submit entry</a><a href="/stats">Player stats</a></nav>{children}</div></body></html>);
}
