import Link from "next/link";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";

const METHODOLOGY_URL = "https://github.com/AhmadProjectss/SimplyChain/blob/main/docs/03-scorecard.md";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="logo" aria-label="SimplyChain home">
        <Logo />
      </Link>
      <SearchBox compact />
      <nav className="site-nav" aria-label="Main">
        <Link href="/projects">Projects</Link>
        <span className="soon" title="Coming soon">
          Compare
        </span>
        <Link href="/events">
          Upcoming
        </Link>
        <a href={METHODOLOGY_URL} target="_blank" rel="noreferrer">
          Methodology
        </a>
      </nav>
    </header>
  );
}
