# Homepage prototypes

Ten different visual directions for the SimplyChain homepage. Every one uses a light theme, very little text, and the four homepage sections from [02-site-structure.md](../../docs/02-site-structure.md#1-homepage): search, featured projects, latest developments and popular comparisons.

- Each is a standalone HTML/CSS file at 1440 × 900 (desktop), rendered to PNG with headless Chromium (Playwright).
- Fonts come from Google Fonts. There are no external images; logos and illustrations are inline SVG placeholders, not real project logos.
- **All numbers, scores and headlines are fake** and only show layout. The scores use a 0–10 scale as a placeholder (the real scale is still open in [03-scorecard.md](../../docs/03-scorecard.md)).

To re-render: open any `.html` file in a browser at 1440 px wide.

---

### 01 · Minimal search
![01 Minimal search](01-minimal-search.png)

Like a search engine: one sentence, one big search box, three quiet text columns. **Strengths:** the calmest and most "simple" one; search comes first. **Weaknesses:** almost nothing to see for people who don't know what to search for; looks a bit empty.

### 02 · Soft cards (mint)
![02 Soft cards](02-soft-cards.png)

Mint background with white rounded cards; each featured card shows a tiny six-bar score shape. **Strengths:** friendly, balanced, all four sections visible without scrolling; evidence-level tags are clear. **Weaknesses:** the most "standard SaaS" look; the mini bar chart needs a legend to mean anything.

### 03 · Editorial (serif, cream)
![03 Editorial](03-editorial.png)

Newspaper style: serif headings, cream paper, thin rules, one lead story about a featured project. **Strengths:** feels trustworthy and research-like, not hype-like; reads well. **Weaknesses:** more text than the brief wants; a lead "story" needs fresh writing all the time.

### 04 · Split hero with illustration (lavender)
![04 Split illustration](04-split-illustration.png)

Big headline and search on the left, abstract card illustration on the right. **Strengths:** strong first impression and clear message; still very little text. **Weaknesses:** the illustration takes space that could show real projects; featured projects are reduced to chips.

### 05 · Bento tiles (pastels)
![05 Bento](05-bento.png)

A grid of pastel tiles of different sizes: hero, two featured projects with one headline score, a big comparison tile, and a latest-news column. **Strengths:** modern, visual, scannable; each tile has one job. **Weaknesses:** showing a single big score ("7/10 adoption") can look like a rating; can feel busy with more content.

### 06 · Sidebar app shell (teal)
![06 Sidebar app](06-sidebar-app.png)

Feels like a light dashboard app: left navigation with categories, search bar on top, cards with three labelled score bars, a developments table. **Strengths:** the most information-rich and the easiest to grow into; categories are one click away. **Weaknesses:** looks like a tool for experts, less welcoming for beginners; sidebar doesn't work on mobile.

### 07 · Comparison first (coral)
![07 Comparison first](07-comparison-first.png)

The hero is a live comparison (ICP vs HBAR) with mirrored score bars; everything else is small below it. **Strengths:** shows the product's unique value right away; very shareable. **Weaknesses:** search is less visible; side-by-side bars could be read as "who wins", which pushes toward advice.

### 08 · Developments timeline (amber)
![08 Timeline](08-timeline.png)

"What changed in crypto, explained simply": a vertical timeline of developments with evidence tags, plus a side list of featured projects and comparisons. **Strengths:** shows the evidence levels (announced vs actually used) very clearly; gives people a reason to come back. **Weaknesses:** depends on a steady flow of good, reviewed developments; less focus on project profiles.

### 09 · Playful rounded (sunny yellow)
![09 Playful](09-playful.png)

Bright yellow background, chunky rounded font, white "pillow" cards with a solid shadow. **Strengths:** most approachable and least intimidating for beginners; memorable. **Weaknesses:** may look less serious and trustworthy for financial research; the yellow can be tiring on a long visit.

### 10 · Swiss dense list (red accent)
![10 Swiss list](10-swiss-list.png)

Black-on-white grid, a giant search line, featured projects as a numbered table with all six scores. **Strengths:** very clear and honest; all scores visible at once; easy to build. **Weaknesses:** a table of numbers is not "minimal text"; feels cold and like a ranking.

---

## Recommendation: top 3 to explore further

1. **02 · Soft cards.** Best balance of calm, friendly and complete. A safe base to build the design system on.
2. **01 · Minimal search.** Closest to the "very little text" brief. Worth combining with the cards from 02 below the fold.
3. **08 · Developments timeline.** The clearest way to show SimplyChain's key idea, that an announcement is not adoption. Could become a homepage section rather than the whole page.

Honourable mention: **07 · Comparison first** has the most distinctive idea, but needs care so comparisons don't read as "buy this one".

A good next step: take the hero from 01, the cards from 02 and the evidence-tagged list from 08, and try them together in Figma.
