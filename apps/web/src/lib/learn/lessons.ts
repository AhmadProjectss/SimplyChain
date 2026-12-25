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
];

export const UPCOMING_LESSONS = [
  "Blocks and transactions",
  "Nodes and validators",
  "Wallets and keys",
  "Coins and tokens",
  "Smart contracts",
  "Gas fees",
  "Layer 1 and Layer 2",
];

export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
