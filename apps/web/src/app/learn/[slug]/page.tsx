import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ScrollIntoView } from "@/components/ScrollIntoView";
import { SiteHeader } from "@/components/SiteHeader";
import { VisualExplainer } from "@/components/VisualExplainer";
import { LESSONS, lessonBySlug } from "@/lib/learn/lessons";

export const generateStaticParams = () => LESSONS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const lesson = lessonBySlug((await params).slug);
  return lesson ? { title: lesson.title, description: lesson.summary } : { title: "Lesson" };
}

export default function LessonPage({ params }: PageProps<"/learn/[slug]">) {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <Link href="/learn" className="back">
          ← All lessons
        </Link>
        <Suspense fallback={<div className="skeleton" style={{ height: 480 }} />}>
          {params.then(({ slug }) => (
            <LessonBody slug={slug} />
          ))}
        </Suspense>
      </main>
    </>
  );
}

function LessonBody({ slug }: { slug: string }) {
  const lesson = lessonBySlug(slug);
  if (!lesson) notFound();
  const next = LESSONS[LESSONS.indexOf(lesson) + 1];

  return (
    <>
      <ScrollIntoView key={slug} className="lesson-view">
        <div className="lesson-head">
          <h1>{lesson.title}</h1>
          <p>{lesson.summary}</p>
        </div>
        <VisualExplainer explainer={{ id: lesson.slug, scenes: lesson.scenes, note: "Names and numbers are examples." }} title="See how it works" />
      </ScrollIntoView>
      <section className="lesson-end">
        <h2>In short</h2>
        <ul>
          {lesson.takeaways.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <h2>Real examples</h2>
        <ul>
          {lesson.projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`}>{p.name}</Link>: {p.why}
            </li>
          ))}
        </ul>
        {next && (
          <p>
            Next lesson: <Link href={`/learn/${next.slug}`}>{next.title} →</Link>
          </p>
        )}
        <p className="lesson-sources">
          Based on{" "}
          {lesson.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && ", "}
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.name}
              </a>
            </span>
          ))}
        </p>
      </section>
    </>
  );
}
