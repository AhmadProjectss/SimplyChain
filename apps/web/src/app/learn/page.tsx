import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { LESSONS } from "@/lib/learn/lessons";

export const metadata: Metadata = {
  title: "Learn the basics",
  description: "Short visual lessons that explain how blockchains work, for complete beginners.",
};

export default function LearnPage() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <div className="lesson-head">
          <h1>Learn the basics</h1>
          <p>Short visual lessons for complete beginners. Each one takes less than a minute.</p>
        </div>
        <ol className="lesson-list">
          {LESSONS.map((lesson, i) => (
            <li key={lesson.slug}>
              <Link href={`/learn/${lesson.slug}`} className="lesson-card">
                <span className="lesson-number" aria-hidden>
                  {i + 1}
                </span>
                <div>
                  <h2>{lesson.title}</h2>
                  <p>{lesson.summary}</p>
                </div>
                <span className="lesson-go" aria-hidden>
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
