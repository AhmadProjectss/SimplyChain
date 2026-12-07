/**
 * Hand-picked projects SimplyChain covers today.
 * `slug` is our URL (/projects/icp); `coingeckoId` is the market-data key.
 *
 * The plain-language text (summary, tokenUse) is written by SimplyChain, not copied from
 * project marketing. Data-source ids say where each project's free data lives.
 */
export type TokenUtility = "required" | "partial" | "governance";

export type Project = {
  slug: string;
  coingeckoId: string;
  name: string;
  ticker: string;
  category: string; // peer group
  summary: string; // what it does, in one or two plain sentences
  tokenUse: string; // what the token is for
  utility: TokenUtility; // is the token needed to use the network?
  github?: string; // main official repository, "owner/repo"
  defillamaChain?: string; // chain name on DeFiLlama (for TVL)
  defillamaFees?: string; // fees/revenue slug on DeFiLlama
  blogFeed?: string; // official blog RSS feed, used for the weekly highlights
};

export const PROJECTS: Project[] = [
  {
    slug: "icp",
    coingeckoId: "internet-computer",
    name: "Internet Computer",
    ticker: "ICP",
    category: "Layer 1",
    summary:
      "A blockchain that runs full apps and websites directly on its network, instead of on cloud servers like AWS.",
    tokenUse:
      "ICP is converted into “cycles”, which pay for computing and storage. It is also staked to vote on network upgrades.",
    utility: "required",
    github: "dfinity/ic",
    defillamaChain: "ICP",
    defillamaFees: "icp",
  },
  {
    slug: "hbar",
    coingeckoId: "hedera-hashgraph",
    name: "Hedera",
    ticker: "HBAR",
    category: "Layer 1",
    summary:
      "A fast, low-fee public network governed by a council of large organisations, aimed at payments, tokens and business records.",
    tokenUse: "HBAR pays transaction fees and is staked to help secure the network.",
    utility: "required",
    github: "hiero-ledger/hiero-consensus-node",
    defillamaChain: "Hedera",
    defillamaFees: "hedera",
    blogFeed: "https://hedera.com/blog/rss.xml",
  },
  {
    slug: "eth",
    coingeckoId: "ethereum",
    name: "Ethereum",
    ticker: "ETH",
    category: "Layer 1",
    summary:
      "The largest smart-contract blockchain. Thousands of apps, tokens and other networks (Layer 2s) are built on it.",
    tokenUse: "ETH pays for every transaction (“gas”) and is staked by validators to secure the network.",
    utility: "required",
    github: "ethereum/go-ethereum",
    defillamaChain: "Ethereum",
    defillamaFees: "ethereum",
    blogFeed: "https://blog.ethereum.org/feed.xml",
  },
  {
    slug: "sol",
    coingeckoId: "solana",
    name: "Solana",
    ticker: "SOL",
    category: "Layer 1",
    summary: "A high-speed blockchain designed for many cheap transactions, popular for trading and payments apps.",
    tokenUse: "SOL pays transaction fees and is staked by validators to secure the network.",
    utility: "required",
    github: "anza-xyz/agave",
    defillamaChain: "Solana",
    defillamaFees: "solana",
  },
  {
    slug: "link",
    coingeckoId: "chainlink",
    name: "Chainlink",
    ticker: "LINK",
    category: "Oracle",
    summary:
      "A network that brings outside data, such as prices, into blockchains, so apps can react to the real world.",
    tokenUse: "LINK pays the node operators who deliver the data, and can be staked as a guarantee of good behaviour.",
    utility: "partial",
    github: "smartcontractkit/chainlink",
    defillamaFees: "chainlink",
  },
  {
    slug: "band",
    coingeckoId: "band-protocol",
    name: "Band Protocol",
    ticker: "BAND",
    category: "Oracle",
    summary: "A network that delivers outside data, such as prices, to blockchains. A smaller competitor to Chainlink.",
    tokenUse: "BAND is staked by the validators who deliver data, and pays for data requests.",
    utility: "partial",
    github: "bandprotocol/chain",
    blogFeed: "https://blog.bandprotocol.com/rss/",
  },
];

export const QUICK_CHIPS = ["icp", "hbar", "eth", "link"];
export const FEATURED = ["icp", "hbar", "eth"];
export const POPULAR_COMPARISONS: [string, string][] = [
  ["icp", "hbar"],
  ["eth", "sol"],
  ["link", "band"],
];

export function projectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function projectByCoingeckoId(id: string): Project | undefined {
  return PROJECTS.find((p) => p.coingeckoId === id);
}

/** Our slug for a CoinGecko id: the curated slug if we have one, otherwise the id itself. */
export function slugForCoingeckoId(id: string): string {
  return projectByCoingeckoId(id)?.slug ?? id;
}

/** Resolve a URL slug to a CoinGecko id (curated slug, or a raw CoinGecko id from search). */
export function coingeckoIdForSlug(slug: string): string {
  return projectBySlug(slug)?.coingeckoId ?? slug;
}
