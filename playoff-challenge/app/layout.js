import "@fontsource-variable/big-shoulders-display";
import "@fontsource-variable/figtree";
import "./globals.css";
import Link from "next/link";
import Nav from "../components/Nav";

export const metadata = {
  title: { default: "Playoff Challenge", template: "%s | Playoff Challenge" },
  description: "NFL playoff fantasy pool with live scoring from ESPN.",
};
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#0f3d2e" };

export default function RootLayout({ children }) {
  return (<html lang="en"><body>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header"><div className="wrap bar">
      <Link href="/" className="brand" prefetch={false}>
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><ellipse cx="16" cy="16" rx="13" ry="8" transform="rotate(-35 16 16)" fill="#ffcf1f" />
          <path d="M9.5 22.5l13-13M13 19l0 0M11.4 17.4l3.2 3.2M14.4 14.4l3.2 3.2M17.4 11.4l3.2 3.2" stroke="#082a20" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
        <span>Playoff Challenge</span>
      </Link>
      <Nav />
    </div></header>
    <main id="main">{children}</main>
    <footer className="foot"><div className="wrap">Stats come from ESPN and update automatically during games.</div></footer>
  </body></html>);
}
