import Link from "next/link";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="logo" aria-label="SimplyChain home">
        <Logo />
      </Link>
      <SearchBox compact />
      <nav className="site-nav" aria-label="Main">
        <Link href="/learn">Learn</Link>
        <Link href="/projects">Projects</Link>
        <Link href="/compare">Compare</Link>
        <Link href="/events">
          Upcoming
        </Link>
        <Link href="/methodology">Methodology</Link>
      </nav>
    </header>
  );
}
