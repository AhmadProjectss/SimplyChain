/**
 * Visual explainers: short looping scenes that show what a project does.
 * A project only gets one after its story was checked against official sources; the others show nothing.
 */
export type Explainer = {
  id: string; // picks the drawing in draw.ts; for projects, this is the CoinGecko id
  scenes: { term: string; caption: string }[]; // the word to learn, and one or two short sentences
  note?: string;
};

export const SCENE_SECONDS = 6;

const EXPLAINERS: Explainer[] = [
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
  },
];

export const explainerFor = (coingeckoId: string) => EXPLAINERS.find((e) => e.id === coingeckoId);
