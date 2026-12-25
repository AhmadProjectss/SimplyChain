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
