import { formatCompact, formatCompactUsd, formatDate, formatPct, formatUsd } from "@/lib/format";
import type { MarketSnapshot } from "@/lib/market/types";

export function MarketStats({ m }: { m: MarketSnapshot }) {
  return (
    <>
      <dl className="stats">
        <div className="stat">
          <dt>Price</dt>
          <dd>{formatUsd(m.priceUsd)}</dd>
        </div>
        <div className="stat">
          <dt>24h change</dt>
          <dd>{formatPct(m.change24hPct)}</dd>
        </div>
        <div className="stat">
          <dt>Market cap</dt>
          <dd>{formatCompactUsd(m.marketCapUsd)}</dd>
        </div>
        <div className="stat">
          <dt>Circulating supply</dt>
          <dd>
            {formatCompact(m.circulatingSupply)} {m.symbol}
          </dd>
        </div>
      </dl>
      <p className="source-line">Source: CoinGecko · updated {formatDate(m.updatedAt)}</p>
    </>
  );
}
