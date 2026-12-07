import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { CoinLogo } from "@/components/CoinLogo";
import { getUpcomingEvents, type EventKind, type UpcomingEvent } from "@/lib/events";
import { getMarkets } from "@/lib/market/coingecko";

export const metadata: Metadata = {
  title: "Upcoming events",
  description: "Dated events announced by crypto projects for the next 2 months, with their sources. Information only.",
};

const KIND_LABEL: Record<EventKind, string> = {
  upgrade: "Network upgrade",
  governance: "Governance vote",
  unlock: "Token unlock",
  launch: "Launch",
  deadline: "Deadline",
  release: "Software release",
  other: "Event",
};

const utc = { timeZone: "UTC" } as const;
const monthTitle = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", ...utc });
const dayNum = new Intl.DateTimeFormat("en-US", { day: "numeric", ...utc });
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", ...utc });
const monthShort = new Intl.DateTimeFormat("en-US", { month: "short", ...utc });
const posted = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", ...utc });

export default function EventsPage() {
  return (
    <>
      <SiteHeader />
      <main className="events-page">
        <h1>Upcoming events</h1>
        <p className="events-intro">
          Dates announced by the projects themselves for the next 2 months: upgrades, votes, launches, deadlines and
          releases. Each one links to its source.
        </p>
        <p className="events-disclaimer">
          For information only. Dates can change, and an event on this list is not a prediction or financial advice.
        </p>
        <Suspense fallback={<EventsSkeleton />}>
          <EventList />
        </Suspense>
      </main>
    </>
  );
}

async function EventList() {
  await connection(); // "today" is the time of the visit, not of the build
  const data = await getUpcomingEvents();
  if (!data) {
    return <p className="empty-note">Upcoming events are temporarily unavailable. Please try again in a few minutes.</p>;
  }

  const today = new Date().toISOString().slice(0, 10);
  const thisMonth = today.slice(0, 7);
  const items = data.items.filter((e) => (e.precision === "month" ? e.date.slice(0, 7) >= thisMonth : e.date >= today));
  const markets = new Map(((await getMarkets([...new Set(items.map((e) => e.coingeckoId))])) ?? []).map((m) => [m.id, m]));

  const months = new Map<string, UpcomingEvent[]>();
  for (const e of items) months.set(e.date.slice(0, 7), [...(months.get(e.date.slice(0, 7)) ?? []), e]);

  return (
    <>
      {items.length === 0 ? (
        <p className="empty-note events-empty">No dated events announced for the next 2 months by the projects we read yet.</p>
      ) : (
        [...months].map(([month, events]) => (
          <section key={month} className="events-month" aria-label={monthTitle.format(new Date(`${month}-01`))}>
            <h2 className="col-title">{monthTitle.format(new Date(`${month}-01`))}</h2>
            <ol className="event-list">
              {events.map((e, i) => (
                <li key={`${e.slug}-${e.date}-${i}`} className="event">
                  <div className="event-date" aria-label={e.precision === "month" ? "Sometime this month" : undefined}>
                    {e.precision === "month" ? (
                      <>
                        <b>{monthShort.format(new Date(e.date))}</b>
                        <span>month</span>
                      </>
                    ) : (
                      <>
                        <b>{dayNum.format(new Date(e.date))}</b>
                        <span>{weekday.format(new Date(e.date))}</span>
                      </>
                    )}
                  </div>
                  <div className="event-body">
                    <div className="event-meta">
                      <Link href={`/projects/${e.slug}`} className="event-project">
                        <CoinLogo src={markets.get(e.coingeckoId)?.image} ticker={e.ticker} size={20} />
                        <b>{e.projectName}</b>
                      </Link>
                      <span className="event-kind">{KIND_LABEL[e.kind]}</span>
                      <span className={`event-certainty event-${e.certainty}`}>
                        {e.certainty === "confirmed" ? "Confirmed date" : "Estimated date"}
                      </span>
                    </div>
                    <h3>{e.title}</h3>
                    <p>{e.description}</p>
                    <a href={e.sourceUrl} target="_blank" rel="noopener noreferrer" className="event-source">
                      {e.sourceLabel}
                      {e.sourceDate ? ` · posted ${posted.format(new Date(e.sourceDate))}` : ""} ↗
                    </a>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
      <p className="events-note">
        {data.method === "ai"
          ? "Found by AI in official blogs, code release notes and GitHub milestones, and checked against the source text."
          : "Found automatically in official blogs and GitHub milestones."}{" "}
        {data.projects.length > 10
          ? `Sources read: the ${data.projects.length} coins we cover, updated weekly (on ${posted.format(new Date(data.generatedAt))}).`
          : `Sources read so far: ${data.projects.join(", ")}.`}{" "}
        Token unlock schedules aren’t included: the free sources we use don’t publish them.
      </p>
    </>
  );
}

function EventsSkeleton() {
  return (
    <div aria-hidden className="event-list">
      {[0, 1, 2].map((i) => (
        <div key={i} className="event event-skeleton" />
      ))}
    </div>
  );
}
