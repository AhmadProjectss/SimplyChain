import Image from "next/image";

/** Coin logo from the market-data provider, or the ticker in a soft circle when there is none. */
export function CoinLogo({ src, ticker, size = 24 }: { src: string | null | undefined; ticker: string; size?: number }) {
  if (src) {
    return <Image className="coin-logo" src={src} alt="" width={size} height={size} />;
  }
  return (
    <span
      className="coin-logo"
      style={{ width: size, height: size, fontSize: Math.max(6, size / (ticker.length > 3 ? 4.5 : 3.2)) }}
      aria-hidden
    >
      {ticker.slice(0, 4)}
    </span>
  );
}
