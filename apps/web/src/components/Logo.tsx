/** SimplyChain mark: two overlapping rounded links, a minimal "chain". */
export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="1.75" y="6.75" width="13" height="10.5" rx="5.25" stroke="var(--accent)" strokeWidth="2.5" />
      <rect x="9.25" y="6.75" width="13" height="10.5" rx="5.25" stroke="var(--text)" strokeWidth="2.5" />
    </svg>
  );
}

export function Logo() {
  return (
    <>
      <LogoMark />
      <span className="wordmark">
        Simply<b>Chain</b>
      </span>
    </>
  );
}
