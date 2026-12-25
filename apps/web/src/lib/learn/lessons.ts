import type { Explainer } from "@/lib/explainers";

/** Beginner lessons for the Learn tab. The facts in each one were checked against its sources. */
export type Lesson = {
  slug: string; // also picks the drawing in lib/explainers/draw.ts
  title: string;
  summary: string;
  scenes: Explainer["scenes"];
  takeaways: string[];
  projects: { slug: string; name: string; why: string }[]; // real examples covered on SimplyChain
  sources: { name: string; url: string }[];
};

export const LESSONS: Lesson[] = [
  {
    slug: "what-is-a-blockchain",
    title: "What is a blockchain?",
    summary: "A shared record that many computers keep together, so no single company is in charge of it.",
    scenes: [
      {
        term: "One record keeper",
        caption: "Normally, one company keeps the record of who paid whom. Everyone has to trust it.",
      },
      {
        term: "Nodes",
        caption: "On a blockchain, many computers each keep a copy of the same record. They’re called nodes.",
      },
      {
        term: "Blocks",
        caption: "New payments are collected into a group, called a block.",
      },
      {
        term: "The chain",
        caption: "Each new block is linked to the one before it. That’s why it’s called a blockchain.",
      },
      {
        term: "Consensus",
        caption: "The computers check each new block, and must agree on it before it’s added.",
      },
      {
        term: "Hard to change",
        caption: "Changing an old block breaks every link after it, so the other computers ignore that copy.",
      },
    ],
    takeaways: [
      "It’s a record, copied across many computers.",
      "New entries are added in blocks, and each block is linked to the one before.",
      "The computers agree on what’s added, so nobody can quietly change the past.",
    ],
    projects: [
      { slug: "bitcoin", name: "Bitcoin", why: "records payments in BTC" },
      { slug: "eth", name: "Ethereum", why: "also runs apps" },
      { slug: "sol", name: "Solana", why: "built for speed" },
    ],
    sources: [
      { name: "Ethereum.org", url: "https://ethereum.org/developers/docs/intro-to-ethereum/" },
      { name: "Bitcoin.org", url: "https://bitcoin.org/en/how-it-works" },
      { name: "Bitcoin developer guide", url: "https://developer.bitcoin.org/devguide/block_chain.html" },
    ],
  },
  {
    slug: "blocks-and-transactions",
    title: "Blocks and transactions",
    summary: "How a payment travels from your wallet into a block, step by step.",
    scenes: [
      {
        term: "Transaction",
        caption: "A transaction is an instruction to the blockchain, such as “send 5 from Ana to Ben”.",
      },
      {
        term: "Signature",
        caption: "Ana’s wallet signs it with her private key. That proves it’s hers, and nobody can alter it.",
      },
      {
        term: "Mempool",
        caption: "The transaction goes to the network and waits with others. Bitcoin calls this the mempool.",
      },
      {
        term: "Into a block",
        caption: "A computer picks waiting transactions, checks them, and packs the valid ones into a block.",
      },
      {
        term: "Confirmations",
        caption: "Once it’s in a block, it’s confirmed. Every new block on top makes it harder to undo.",
      },
      {
        term: "Transaction ID",
        caption: "Each transaction gets its own ID, so anyone can look it up on the blockchain.",
      },
    ],
    takeaways: [
      "A transaction is a signed instruction.",
      "It waits its turn, then goes into a block.",
      "More blocks on top means it’s safer to count on.",
    ],
    projects: [
      { slug: "bitcoin", name: "Bitcoin", why: "a new block about every 10 minutes" },
      { slug: "eth", name: "Ethereum", why: "payments, and actions in apps" },
    ],
    sources: [
      { name: "Ethereum.org", url: "https://ethereum.org/developers/docs/transactions/" },
      { name: "Bitcoin.org", url: "https://bitcoin.org/en/how-it-works" },
      { name: "Bitcoin developer guide", url: "https://developer.bitcoin.org/devguide/payment_processing.html" },
    ],
  },
  {
    slug: "nodes-and-validators",
    title: "Nodes and validators",
    summary: "Who runs the computers behind a blockchain, and why they do it.",
    scenes: [
      {
        term: "Full node",
        caption: "A full node keeps the record and checks every new block against the rules.",
      },
      {
        term: "Anyone can join",
        caption: "On networks like Bitcoin and Ethereum, anyone can run a node. If one stops, the others carry on.",
      },
      {
        term: "Miners",
        caption: "On Bitcoin, miners race to solve a puzzle. The winner adds the next block and earns bitcoin.",
      },
      {
        term: "Validators",
        caption: "Ethereum uses validators instead. They lock up ETH to take part, which is called staking.",
      },
      {
        term: "Taking turns",
        caption: "A validator is picked at random to propose a block. Others vote on it, and they earn rewards.",
      },
      {
        term: "Slashing",
        caption: "A validator that cheats can lose some or all of its locked ETH.",
      },
    ],
    takeaways: [
      "Nodes check the rules. Miners or validators add new blocks.",
      "Mining is called proof of work. Staking is called proof of stake.",
      "Rewards keep them honest, and cheating costs them money.",
    ],
    projects: [
      { slug: "bitcoin", name: "Bitcoin", why: "uses miners" },
      { slug: "eth", name: "Ethereum", why: "uses validators" },
      { slug: "sol", name: "Solana", why: "uses validators" },
    ],
    sources: [
      { name: "Ethereum.org: nodes", url: "https://ethereum.org/developers/docs/nodes-and-clients/" },
      { name: "Ethereum.org: proof of stake", url: "https://ethereum.org/developers/docs/consensus-mechanisms/pos/" },
      { name: "Bitcoin.org", url: "https://bitcoin.org/en/how-it-works" },
    ],
  },
  {
    slug: "wallets-and-keys",
    title: "Wallets and keys",
    summary: "How people hold crypto, and what they must never share.",
    scenes: [
      {
        term: "Wallet",
        caption: "A wallet is an app for your account. Your coins stay on the blockchain, not inside the app.",
      },
      {
        term: "Address",
        caption: "Your address is like an account number. You can share it to receive coins.",
      },
      {
        term: "Private key",
        caption: "Your private key controls your coins. Whoever has it can spend them.",
      },
      {
        term: "Recovery phrase",
        caption: "Many wallets give you 12 or 24 words. They bring your account back on a new phone.",
      },
      {
        term: "Never share it",
        caption: "Nobody honest will ask for your key or your words. Anyone who gets them can take your coins.",
      },
      {
        term: "Who holds the key?",
        caption: "On an exchange, the company holds the key for you. With your own wallet, only you do.",
      },
    ],
    takeaways: [
      "Share your address. Never share your private key or recovery phrase.",
      "If you lose your phrase and your device, nobody can restore your coins.",
      "On an exchange, you rely on that company to keep your coins safe.",
    ],
    projects: [
      { slug: "bitcoin", name: "Bitcoin", why: "held in a Bitcoin wallet" },
      { slug: "eth", name: "Ethereum", why: "one wallet for ETH and its tokens" },
    ],
    sources: [
      { name: "Ethereum.org: wallets", url: "https://ethereum.org/wallets/" },
      { name: "Ethereum.org: security", url: "https://ethereum.org/security/" },
      { name: "Bitcoin.org: secure your wallet", url: "https://bitcoin.org/en/secure-your-wallet" },
    ],
  },
  {
    slug: "coins-and-tokens",
    title: "Coins and tokens",
    summary: "They look alike, but a coin has its own blockchain and a token borrows one.",
    scenes: [
      {
        term: "Coin",
        caption: "A coin belongs to its own blockchain. BTC is Bitcoin’s coin, and ETH is Ethereum’s.",
      },
      {
        term: "What a coin is for",
        caption: "It pays the network’s fees, and rewards the computers that run it.",
      },
      {
        term: "Token",
        caption: "A token is created on top of an existing blockchain. LINK, UNI and AAVE started on Ethereum.",
      },
      {
        term: "Stablecoin",
        caption: "A stablecoin is a token designed to stay near a fixed value, often one dollar. It can still fail.",
      },
      {
        term: "NFT",
        caption: "Most tokens are all the same. An NFT is one of a kind, such as a piece of digital art.",
      },
      {
        term: "Supply",
        caption: "Every coin has its own rules for how many can exist. Bitcoin stops at 21 million.",
      },
    ],
    takeaways: [
      "A coin runs its own blockchain. A token uses someone else’s.",
      "Tokens can stand for many things: a dollar, a vote, or a piece of art.",
      "A coin’s supply rules are part of what makes it different.",
    ],
    projects: [
      { slug: "bitcoin", name: "Bitcoin", why: "a coin" },
      { slug: "link", name: "Chainlink", why: "a token" },
      { slug: "uniswap", name: "Uniswap", why: "a token" },
    ],
    sources: [
      { name: "Ethereum.org: ether", url: "https://ethereum.org/developers/docs/intro-to-ether/" },
      { name: "Ethereum.org: tokens", url: "https://ethereum.org/developers/docs/standards/tokens/erc-20/" },
      { name: "Ethereum.org: stablecoins", url: "https://ethereum.org/stablecoins/" },
      { name: "Bitcoin.org", url: "https://bitcoin.org/en/faq" },
    ],
  },
  {
    slug: "smart-contracts",
    title: "Smart contracts",
    summary: "Programs on a blockchain that follow their rules by themselves.",
    scenes: [
      {
        term: "Smart contract",
        caption: "A smart contract is a program stored on a blockchain. When its rule is met, it acts by itself.",
      },
      {
        term: "Like a vending machine",
        caption: "Put in the right amount and you get the item. Put in too little and nothing happens.",
      },
      {
        term: "No middleman",
        caption: "Two people can swap without a company in between. Both sides happen together, or not at all.",
      },
      {
        term: "Apps",
        caption: "Apps built with smart contracts can offer lending, trading, games and more.",
      },
      {
        term: "Hard to change",
        caption: "Once it’s on the blockchain, its code usually can’t be changed. A mistake can stay there too.",
      },
      {
        term: "Oracles",
        caption: "A smart contract can’t go online. Oracles, such as Chainlink, send it information like prices.",
      },
    ],
    takeaways: [
      "A smart contract follows “if this, then that” rules.",
      "It removes the need for a company in the middle.",
      "Mistakes in the code can be costly, because they’re hard to fix.",
    ],
    projects: [
      { slug: "eth", name: "Ethereum", why: "where many smart contracts run" },
      { slug: "aave", name: "Aave", why: "lending" },
      { slug: "link", name: "Chainlink", why: "brings in outside data" },
    ],
    sources: [
      { name: "Ethereum.org: introduction", url: "https://ethereum.org/smart-contracts/" },
      { name: "Ethereum.org: developer docs", url: "https://ethereum.org/developers/docs/smart-contracts/" },
      { name: "Chainlink", url: "https://chain.link/education-hub/oracle-problem" },
    ],
  },
  {
    slug: "gas-fees",
    title: "Gas fees",
    summary: "Why using a blockchain costs money, and why the price keeps changing.",
    scenes: [
      {
        term: "Gas",
        caption: "Every transaction makes the network’s computers do some work. Gas is the fee for that work.",
      },
      {
        term: "More work costs more",
        caption: "A simple payment needs little gas. Using an app usually needs more.",
      },
      {
        term: "Busy times",
        caption: "Each block has limited space. When many people want in, fees go up.",
      },
      {
        term: "Tips",
        caption: "You can add a tip, so that a validator is more likely to pick your transaction first.",
      },
      {
        term: "Paid in the network’s coin",
        caption: "Gas on Ethereum is paid in ETH, so you usually need some ETH even to send a token.",
      },
      {
        term: "Failed transactions",
        caption: "If a transaction fails, you still pay for the gas it used. The computers did the work.",
      },
    ],
    takeaways: [
      "Gas pays for the network’s work.",
      "It costs more when the network is busy.",
      "Keep a little of the network’s own coin for fees.",
    ],
    projects: [
      { slug: "eth", name: "Ethereum", why: "gas is paid in ETH" },
      { slug: "sol", name: "Solana", why: "fees are paid in SOL" },
      { slug: "arbitrum", name: "Arbitrum", why: "a layer 2 made to lower fees" },
    ],
    sources: [
      { name: "Ethereum.org: gas", url: "https://ethereum.org/developers/docs/gas/" },
      { name: "Ethereum.org: transactions", url: "https://ethereum.org/developers/docs/transactions/" },
      { name: "Bitcoin.org", url: "https://bitcoin.org/en/faq" },
    ],
  },
  {
    slug: "layer-1-and-layer-2",
    title: "Layer 1 and layer 2",
    summary: "Why some networks are built on top of others.",
    scenes: [
      {
        term: "Layer 1",
        caption: "A layer 1 is a main blockchain with its own computers, such as Bitcoin, Ethereum or Solana.",
      },
      {
        term: "Limited space",
        caption: "Only so much fits in each block. When a layer 1 is busy, it can get slow and expensive.",
      },
      {
        term: "Layer 2",
        caption: "A layer 2 is a separate network built on top of a layer 1, to take on some of the work.",
      },
      {
        term: "Rollups",
        caption: "A rollup is a common kind of layer 2. It bundles many transactions and saves them on the layer 1.",
      },
      {
        term: "Lower fees",
        caption: "Everyone in the bundle shares the layer 1 cost, so each person pays less.",
      },
      {
        term: "Bridges",
        caption: "You move coins to a layer 2 through a bridge. Bridges add risk, and some have been hacked.",
      },
    ],
    takeaways: [
      "A layer 1 is the foundation. A layer 2 is built on top.",
      "Layer 2s make transactions cheaper by bundling them.",
      "Moving between them uses a bridge, which has its own risks.",
    ],
    projects: [
      { slug: "eth", name: "Ethereum", why: "a layer 1" },
      { slug: "arbitrum", name: "Arbitrum", why: "a layer 2 on Ethereum" },
      { slug: "mantle", name: "Mantle", why: "a layer 2 on Ethereum" },
    ],
    sources: [
      { name: "Ethereum.org: layer 2", url: "https://ethereum.org/layer-2/learn/" },
      { name: "Ethereum.org: scaling", url: "https://ethereum.org/developers/docs/scaling/" },
      { name: "Ethereum.org: bridges", url: "https://ethereum.org/bridges/" },
    ],
  },
];

export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
