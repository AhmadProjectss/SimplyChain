/**
 * Visual explainers: short looping scenes that show what a project does.
 * A project only gets one after its story was checked against official sources; the others show nothing.
 */
export type Explainer = {
  id: string; // picks the drawing in draw.ts; for projects, this is the CoinGecko id
  scenes: { term: string; caption: string }[]; // the word to learn, and one or two short sentences
  note?: string;
  lessons?: string[]; // lessons to read first, by slug (../learn/lessons.ts)
};

export const SCENE_SECONDS = 6;

const EXPLAINERS: Explainer[] = [
  {
    // Sources: https://bitcoin.org/en/faq
    //          https://developer.bitcoin.org/devguide/transactions.html
    //          https://developer.bitcoin.org/devguide/block_chain.html
    //          https://developer.bitcoin.org/devguide/mining.html
    //          https://developer.bitcoin.org/reference/block_chain.html
    //          https://bitcoin.org/en/halving
    //          https://docs.lightning.engineering/the-lightning-network/payment-channels/lifecycle-of-a-payment-channel
    id: "bitcoin",
    scenes: [
      {
        term: "Peer-to-peer",
        caption: "Bitcoin is digital money. People send it straight to each other, with no bank in between.",
      },
      {
        term: "Coins in pieces (UTXO)",
        caption: "Your balance is made of pieces. You spend a whole piece, and the change comes back to you.",
      },
      {
        term: "Proof of work",
        caption: "Miners race to find a winning number, called a hash. It’s hard to find, but easy to check.",
      },
      {
        term: "Block reward",
        caption: "The winner adds the next block. They earn newly created bitcoin, plus the fees people paid.",
      },
      {
        term: "Difficulty",
        caption: "When more miners join, the puzzle gets harder. Blocks keep coming about every 10 minutes.",
      },
      {
        term: "Halving",
        caption: "About every four years, the new bitcoin per block is cut in half. The total stops at 21 million.",
      },
      {
        term: "Most work wins",
        caption: "To change an old payment, an attacker must redo the work and overtake all the other miners.",
      },
      {
        term: "Lightning Network",
        caption: "For small, quick payments, two people can open a channel. Bitcoin only records the start and end.",
      },
    ],
    note: "Names, payments and hashes are examples.",
    lessons: ["blocks-and-transactions", "nodes-and-validators", "wallets-and-keys"],
  },
  {
    // Sources: https://ethereum.org/what-is-ethereum/
    //          https://ethereum.org/developers/docs/evm/
    //          https://ethereum.org/developers/docs/standards/tokens/erc-20/
    //          https://ethereum.org/defi/
    //          https://ethereum.org/developers/docs/blocks/
    //          https://ethereum.org/developers/docs/consensus-mechanisms/pos/
    //          https://ethereum.org/developers/docs/gas/
    //          https://ethereum.org/roadmap/danksharding/
    // Timings checked in December 2026. Check them again after big upgrades.
    id: "ethereum",
    scenes: [
      {
        term: "A shared computer",
        caption: "Bitcoin is mostly for payments. Ethereum is a shared computer that anyone can build apps on.",
      },
      {
        term: "Ethereum Virtual Machine (EVM)",
        caption: "Every node runs the same program and must get the same result. A wrong answer is ignored.",
      },
      {
        term: "Token standard (ERC-20)",
        caption: "Many tokens on Ethereum follow the same rules, so any wallet or app can work with them.",
      },
      {
        term: "Decentralized finance (DeFi)",
        caption: "Apps let people trade, lend and borrow without a bank. One app can plug into another.",
      },
      {
        term: "Slots",
        caption: "Every 12 seconds, a validator is picked at random to add the next block.",
      },
      {
        term: "Finality",
        caption: "After about 15 minutes, a block is final. Undoing it would cost attackers a huge amount of ETH.",
      },
      {
        term: "Burned fees",
        caption: "Part of every fee is destroyed, or “burned”. The tip goes to the validator.",
      },
      {
        term: "Rollups and blobs",
        caption: "Layer 2 networks bundle many payments and save them on Ethereum, in cheap space called blobs.",
      },
    ],
    note: "Names and amounts are examples.",
    lessons: ["smart-contracts", "gas-fees", "layer-1-and-layer-2"],
  },
  {
    // Sources: https://solana.com/upgrades/alpenglow (new voting system, live since October 2026)
    //          https://www.anza.xyz/alpenglow
    //          https://solana.com/docs/core/transactions
    //          https://solana.com/docs/core/fees/fee-structure
    //          https://www.helius.dev/blog/consensus-on-solana
    // Checked in December 2026.
    id: "solana",
    scenes: [
      {
        term: "Built for speed",
        caption: "Solana is one fast blockchain, made for lots of small payments and trades.",
      },
      {
        term: "Parallel transactions",
        caption: "Each transaction lists the accounts it uses. If two don’t share an account, they run at the same time.",
      },
      {
        term: "Leaders and blocks",
        caption: "A new block comes about every 0.2 seconds. Validators take turns to make them, four in a row.",
      },
      {
        term: "Fast finality (Alpenglow)",
        caption: "Validators send their votes straight to each other. A block is usually final in under a second.",
      },
      {
        term: "Programs and accounts",
        caption: "On Solana, smart contracts are called programs. The code and the data are kept in separate accounts.",
      },
      {
        term: "Tiny fees",
        caption: "A basic fee is 0.000005 SOL. Half of it is destroyed, or “burned”, and the validator gets the other half.",
      },
      {
        term: "Staking",
        caption: "People can delegate SOL to a validator and share its rewards. The SOL stays theirs.",
      },
    ],
    note: "Names and amounts are examples.",
    lessons: ["nodes-and-validators", "smart-contracts", "gas-fees"],
  },
  {
    // Sources: https://aave.com/docs/aave-v3/overview
    //          https://aave.com/help/supplying/supply-tokens
    //          https://aave.com/help/borrowing/liquidations
    //          https://aave.com/docs/aave-v3/guides/flash-loans
    //          https://aave.com/docs/aave-v4
    //          https://aave.com/docs/ecosystem/governance
    // Checked in December 2026.
    id: "aave",
    scenes: [
      {
        term: "Lending pool",
        caption: "People put crypto in a shared pool, and others borrow from it. There is no bank in between.",
      },
      {
        term: "Interest",
        caption: "Borrowers pay interest, and lenders earn it. Lenders hold aTokens, and their balance grows by itself.",
      },
      {
        term: "Interest rate",
        caption: "When more of the pool is borrowed, the rate goes up. When people pay back, it goes down.",
      },
      {
        term: "Collateral",
        caption: "To borrow, you first lock crypto that is worth more than the loan.",
      },
      {
        term: "Liquidation",
        caption: "If the locked crypto loses too much value, someone else repays part of the loan and takes some of it.",
      },
      {
        term: "Flash loan",
        caption: "A loan with nothing locked, paid back within the same transaction. If it isn’t, the loan is cancelled.",
      },
      {
        term: "Hub and Spokes (Aave V4)",
        caption: "In the newest version, many markets, called Spokes, share the money of one Hub.",
      },
      {
        term: "Governance",
        caption: "People who hold the AAVE token vote on changes, such as adding a new coin.",
      },
    ],
    note: "Names and amounts are examples.",
    lessons: ["smart-contracts", "coins-and-tokens"],
  },
  {
    // Sources: https://docs.internetcomputer.org/concepts/canisters
    //          https://docs.internetcomputer.org/concepts/network-overview
    //          https://docs.internetcomputer.org/concepts/cycles
    //          https://docs.internetcomputer.org/concepts/chain-fusion
    //          https://docs.internetcomputer.org/concepts/governance
    // Checked in December 2026.
    id: "internet-computer",
    scenes: [
      {
        term: "Whole apps on a blockchain",
        caption: "Most apps run on one company’s servers. Here, they run on many independent computers.",
      },
      {
        term: "Canister",
        caption: "A canister is a smart contract that holds an app’s code and data. It can even show web pages.",
      },
      {
        term: "Subnets",
        caption: "The computers work in groups called subnets, each with its own blockchain. More subnets make more room.",
      },
      {
        term: "Replication",
        caption: "Every computer in a subnet runs the same canisters. One computer can’t change the data alone.",
      },
      {
        term: "Cycles",
        caption: "Apps pay for their own computing with cycles, which are made from ICP. Using an app can be free.",
      },
      {
        term: "Chain Fusion",
        caption: "Apps can hold and send bitcoin directly. The key is split, so no single computer ever has it.",
      },
      {
        term: "Network Nervous System (NNS)",
        caption: "People lock ICP to vote on changes. When a vote passes, the network carries it out.",
      },
    ],
    note: "Names and amounts are examples.",
    lessons: ["smart-contracts", "nodes-and-validators", "wallets-and-keys"],
  },
  {
    // Sources: https://docs.hedera.com/hedera/core-concepts/hashgraph-consensus-algorithms
    //          https://docs.hedera.com/hedera/core-concepts/hashgraph-consensus-algorithms/gossip-about-gossip
    //          https://docs.hedera.com/hedera/core-concepts/hashgraph-consensus-algorithms/virtual-voting
    //          https://docs.hedera.com/hedera/networks/mainnet/fees
    //          https://hederacouncil.org/
    //          https://docs.hedera.com/hedera/core-concepts/tokens
    // Checked in December 2026.
    id: "hedera-hashgraph",
    scenes: [
      {
        term: "Hashgraph",
        caption: "Hedera isn’t a chain of blocks. It records events in a web, called a hashgraph.",
      },
      {
        term: "Gossip",
        caption: "Each computer tells another, picked at random, everything it knows. News spreads very fast.",
      },
      {
        term: "Gossip about gossip",
        caption: "Each message also says who talked to whom. That gives every computer the same map.",
      },
      {
        term: "Virtual voting",
        caption: "Using the map, each computer works out how the others would vote. No votes need to be sent.",
      },
      {
        term: "Final order",
        caption: "Within seconds, every transaction gets a time and a place in line. After that, it can’t change.",
      },
      {
        term: "Fees set in dollars",
        caption: "A basic payment costs $0.0001, paid in HBAR. If HBAR’s price changes, the dollar cost doesn’t.",
      },
      {
        term: "Hedera Council",
        caption: "Large organisations run Hedera together, up to 39 of them. Each has one vote.",
      },
      {
        term: "Token Service",
        caption: "Anyone can make a token with a built-in service, without writing a smart contract.",
      },
    ],
    note: "Names and amounts are examples.",
    lessons: ["what-is-a-blockchain", "nodes-and-validators", "gas-fees"],
  },
  {
    // Sources: https://xrpl.org/docs/introduction/what-is-the-xrp-ledger
    //          https://xrpl.org/docs/introduction/what-is-xrp
    //          https://xrpl.org/docs/concepts/consensus-protocol
    //          https://xrpl.org/docs/concepts/transactions/transaction-cost
    //          https://xrpl.org/docs/concepts/payment-types/cross-currency-payments
    //          https://xrpl.org/docs/concepts/tokens/decentralized-exchange
    //          https://xrpl.org/docs/concepts/payment-types/escrow
    // Checked in December 2026.
    id: "ripple",
    scenes: [
      {
        term: "XRP Ledger",
        caption: "XRP is the coin of the XRP Ledger, a blockchain made for payments. They arrive within seconds.",
      },
      {
        term: "Consensus",
        caption: "There is no mining. Each server has a list of validators it trusts, and waits until enough of them agree.",
      },
      {
        term: "Transaction cost",
        caption: "A payment costs a tiny bit of XRP. It’s destroyed, so nobody earns it.",
      },
      {
        term: "Where XRP came from",
        caption: "All 100 billion XRP were made at the start. Most went to a company, now called Ripple.",
      },
      {
        term: "Bridge currency",
        caption: "A payment can start as dollars and arrive as pesos. XRP can sit in the middle when that’s cheaper.",
      },
      {
        term: "Built-in exchange",
        caption: "People can trade XRP and tokens on the ledger itself. It has had an exchange since 2012.",
      },
      {
        term: "Escrow",
        caption: "XRP can be locked until a set date. Ripple locked 55 billion XRP this way in 2017.",
      },
    ],
    note: "Names and amounts are examples.",
    lessons: ["blocks-and-transactions", "nodes-and-validators"],
  },
  {
    // Sources: https://docs.chain.link/architecture-overview/architecture-decentralized-model
    //          https://chain.link/education-hub/oracle-problem
    //          https://docs.chain.link/architecture-overview/off-chain-reporting
    //          https://docs.chain.link/data-feeds/proof-of-reserve
    //          https://docs.chain.link/vrf
    //          https://docs.chain.link/ccip
    //          https://chain.link/economics/staking
    id: "chainlink",
    scenes: [
      {
        term: "The oracle problem",
        caption: "Apps on a blockchain run on smart contracts. They can’t go online to look up a price.",
      },
      {
        term: "Node operators",
        caption: "Chainlink’s node operators are independent computers. Each one looks up the price online.",
      },
      {
        term: "Median",
        caption: "They share their answers and use the middle one, so one wrong answer can’t decide the result.",
      },
      {
        term: "Price feed",
        caption: "The price is put on the blockchain, where apps can use it. Operators are paid in LINK.",
      },
      {
        term: "Proof of Reserve",
        caption: "It isn’t only prices. Chainlink can also report how much real money backs a digital coin.",
      },
      {
        term: "Random numbers (VRF)",
        caption: "Games need luck that nobody can rig. Chainlink sends a random number, with proof it’s fair.",
      },
      {
        term: "Cross-chain (CCIP)",
        caption: "Blockchains can’t talk to each other either. Chainlink carries tokens and messages between them.",
      },
      {
        term: "Staking",
        caption: "Operators lock up LINK as a guarantee. If they fail to do their job, they can lose some of it.",
      },
    ],
    note: "Numbers are examples.",
    lessons: ["what-is-a-blockchain", "smart-contracts"],
  },
];

export const explainerFor = (coingeckoId: string) => EXPLAINERS.find((e) => e.id === coingeckoId);
