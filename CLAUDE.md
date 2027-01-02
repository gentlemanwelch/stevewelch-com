# stevewelch.com — Claude context

Loaded automatically at the start of every Claude session in this repo. Keep it
lean; it points into deeper docs rather than repeating them.

## What this is

The personal site of Steve Welch — entrepreneur, investor, former CEO of Restore
Hyper Wellness (he stepped down 10 Feb 2025 and remains on its board), and paid
keynote speaker. It replaced a WordPress site in August 2026, and was redesigned
as **Built for Change** in September 2026.

**Its one job is to convert an event organizer who found it through search into
a booking inquiry that reaches Steve's team directly, with no speaker bureau in
between.** Engagements start at $20,000, so a single additional booking pays
for a great deal of work here. Judge changes against that outcome.

- **Domain:** stevewelch.com — registered at IONOS, where the old WordPress site
  was hosted. See "DNS cutover" in [`README.md`](README.md).
- **Stack:** Next.js 16 (App Router) · React 19 · Tailwind v4 · Resend for the
  inquiry form. Three runtime dependencies, deliberately.

## The rule that drives every technical decision

**Everything renders to static HTML at build time. Nothing that matters may
require client JavaScript to become visible.**

This is not a style preference. Vercel and MERJ measured 500M+ GPTBot requests
and found zero JavaScript execution; ClaudeBot downloaded JS in 23.84% of
requests and executed none; PerplexityBot parses static HTML only. Only Gemini
renders JS. Content behind client-side rendering is not merely deprioritized by
those crawlers — it is invisible.

So: server components by default. `"use client"` only for genuine interaction
(the two forms). If a change would move content behind hydration, it is the
wrong change. Check `npm run build` output — every route should be `○` or `●`,
never `ƒ`, except the routes under `/api/` and the private CRM under `/admin/`,
whose pages depend on who is asking.

## Before you push

```bash
npm run build      # the only check that catches what a deploy catches
npm run lint       # must be clean — zero warnings, not just zero errors
npm run typecheck
```

Type-checking alone passes on code that fails to build; bundling errors surface
only when the bundler runs.

## Where content lives

All copy is in `content/`. Components should not contain prose.

| File | Holds |
|---|---|
| `site.ts` | Name, domain, nav, contact email, socials, fee visibility |
| `home.ts` | Homepage sections, in the order the page renders them |
| `speaking.ts` | **The keynotes** — Purpose / People / Process, then AI and Hyper Wellness as keynotes of their own. `talks` is the one list |
| `bio.ts` | About page, three bio lengths, stat counters |
| `books.ts`, `foundation.ts`, `media.ts`, `faq.ts`, `testimonials.ts` | As named |
| `legal.ts` | Privacy policy and terms, transcribed from the original |
| `media-manifest.ts` | Image paths and the logo lists (with each mark's measured ratio) |
| `landing-pages.ts` | **Google Ads landing pages — one object per campaign** |
| `contact.ts`, `event-planners.ts`, `not-found.ts` | Those pages' own copy |

Adding a talk, a book, or a campaign is one object in the relevant array. The
page, sitemap entry, structured data and internal links all follow.

## Provenance — do not invent

Every biographical claim, logo, endorsement and media appearance came from the
WordPress export (`stevewelch.WordPress.20260826.xml`, August 2026). Nothing
here was invented, and nothing should be.

Two facts contradict third-party sources; the site's own words won and remain
correct: **Mitos sold at 30, not 29**, and the buyer was **Parker (NYSE: PH)**,
not an unnamed Fortune 500 company.

**The company count has two numbers, and they are not interchangeable**
(Steve, 2026-09-28). **400+** is Steve personally: companies he built from
scratch or was first investor in, his own investments included. **350+** is
Dreamit Ventures alone. The $10B+ combined market cap belongs to Dreamit's
companies, and so to the companies Steve has invested in. Never write
"Dreamit … 400" or "Steve … 350". **Restore is 200+ locations** (Steve, same
day), everywhere; 225 is retired.

The endorsements in `testimonials.ts` are for the **book**, and are labelled as
such wherever they appear. Presenting them as speaking testimonials would be
dishonest. Speaking testimonials from event organizers are still needed and are
the single highest-value addition to this site.

Anything unverified carries a `REVIEW:` comment. Do not quietly resolve one by
guessing.

## URLs are load-bearing

Every page keeps the exact path WordPress served it on, trailing slash included:

```
/  /about/  /speaking/  /books/  /books/restore/
/writings-media/  /welch-family-foundation/  /contact/
/privacy-policy/  /terms-and-conditions/
```

Those URLs are indexed and carry earned authority. **Do not rename them.**
`trailingSlash: true` is what makes the slash match — removing it turns every
indexed URL into a redirect.

Anything that 404s in Search Console's Coverage report belongs in `redirects()`
in `next.config.ts`. A redirect preserves ranking; a 404 discards it.

## Route groups and the two layouts

- `app/(site)/` — the public site. Its layout adds header, `<main>`, footer.
- `app/lp/` — Google Ads landing pages. **No site navigation, by design.**

The route group exists precisely so `/lp/` can opt out of the chrome: a layout
cannot remove what its parent rendered. The first version of these pages shipped
with the full nav bar, every link an exit on a click that cost money. Do not
move the header back into the root layout.

Route groups do not appear in URLs — `app/(site)/about/` still serves `/about/`.

**Every page returns ONE root element (`<div>`), never a Fragment.** Next 16.3
scrolls a newly navigated page into view through a Fragment ref, and that calls
`scrollIntoView` on each top-level child in turn. With a page of eight sections
it landed partway down: clicking "Speaking" opened on Speaking Engagements,
below the hero (fixed 2026-10-01). One wrapper is one target, already in view.

## Landing pages (`/lp/`)

`noindex, follow`, absent from the sitemap, disallowed in robots.txt. They
duplicate organic pages by construction; indexed, they compete with the pages
meant to rank and Google picks the winner. `follow` keeps link equity flowing.
Paid traffic is unaffected — ads do not require indexing.

`gclid`, `wbraid`, `gbraid` and the `utm_*` set are captured from the ad click
and travel with the inquiry, so a booking can be traced to the keyword that
produced it. **Do not remove that capture** — without it, campaign performance
gets measured in form fills, which is the wrong unit when one booking pays for a
year of spend.

## The beach house model (`/krazykites/`)

A 3D walk-through of Steve's South Padre Island house, added at his request
2026-12-29. It has nothing to do with speaking: not in the navigation, not in
the sitemap, and `noindex` by header (`next.config.ts`).

- **Plain files in `public/krazykites/`**, not a Next.js page. A rewrite in
  `next.config.ts` maps the folder's address to its `index.html`. It loads no
  analytics and shares no code or styles with the site.
- **Generated elsewhere; do not edit by hand.** The files are exported from the
  model's own source, and a new version replaces the whole folder.
- **The neighbors' houses are in it** (Steve, 2026-12-30), as simplified
  outsides, so the views from the windows are true. **The builder's open
  questions are not**: this repository and the page are both public.

## The CRM record

Every booking inquiry is saved to a Supabase database as well as emailed
(`lib/crm/`, called from `app/api/inquiry/route.ts`). The CRM's screens at
`/admin` are being built on top of this record, a step at a time.

- **The email to Steve is the transaction; the record is a copy.** Nothing in
  `lib/crm/` may throw into the inquiry route. A failed save is announced at
  the top of that email and never shown to the organizer.
- **One submission, one record, one of each email.** The form sends a
  `submission_id` and reuses it on a retry (`lib/submissionId.ts`); the save
  and both sends key on it (`sendOnce` in `lib/crm/resend.ts`).
- **Off the live site, no email reaches the address typed.** `leadRecipient`
  in `lib/crm/resend.ts` is the one place that rule lives. Every email written
  for a lead takes its recipient from it.
- **The database is closed to browsers.** Row-level security on, a
  refuse-everything policy, no grants to `anon` or `authenticated`, and execute
  revoked on every function — a function in `public` is callable through the
  API by default. Every new table and function gets all four.
- **A migration is a file in `supabase/migrations/`, applied BEFORE the code
  that needs it is merged.** Structure only: no data, no keys, no addresses.
  Test it first on the real database in a single `do $$ … $$` block that runs
  the migration, tries every case, and ends with `raise exception`, so all of
  it rolls back. After applying, compare `md5(prosrc)` of each function with
  the file: the text was pasted by hand, and the file is the record.
- **`npm run build && node scripts/test-inquiry-route.mjs`** runs the real
  route against stand-ins for Supabase and Resend and checks each rule above.
  Run it after any change to the route, a form's payload, or `lib/crm/`.
- Lead data never goes in this repository, in a URL, or in Analytics.

## The private CRM at /admin

One Google account may open it: the address in `ADMIN_GOOGLE_EMAIL`. Sign-in
is hand-written ("Sign in with Google", `lib/crm/google.ts`), the session is a
signed cookie (`lib/crm/session.ts`), and there is no auth library and no
`proxy.ts`.

- **Every admin page, route handler and server action calls `requireAdmin()`
  (or `adminSession()`) ITSELF.** A layout is not a guard: Next.js does not
  re-run a layout when moving between its pages. A new page without the call
  is a public page.
- **Half-configured means shut.** With any of the four settings missing,
  `adminConfig()` is null and nothing opens. Never add a fallback that lets a
  missing setting mean "allow".
- **No analytics, ever, on `/admin`.** A lead's page is titled with the lead's
  name, and analytics reports page titles. The tag, the click tracking and the
  entity markup live in `components/SiteScripts.tsx`, rendered by the PUBLIC
  layouts only — `app/(site)/layout.tsx`, `app/lp/layout.tsx`,
  `app/not-found.tsx`. Do not move them back into the root layout, and render
  `SiteScripts` in any new public layout.
- **Build an absolute address from `requestOrigin(request)`, never from
  `request.url`.** Behind a proxy the latter can carry the server's own
  hostname. Sign-in broke on exactly that in testing.
- **A page beside a layout does not get that layout's title template.**
  `app/admin/page.tsx` sets its title with `absolute`; pages in folders below
  it use the template.
- **The screens are drawn to mockups Steve signed off** (11 November 2026).
  Their words are in `content/admin.ts`. A new screen gets a mockup and his
  sign-off before it gets code.
- **`npm run build && node scripts/test-admin-door.mjs`** tries every way in
  that should fail, and the one that should work. Run it after any change
  here.
- **A screen asks the database only for what it shows.** The Leads list never
  selects an email address, and nothing selects `reply_token`. Lead reads are
  in `lib/crm/leads.ts`; `scripts/test-admin-leads.mjs` checks the queries.
- **A value from an address is checked before it goes near a query**:
  `isRecordId()` in the page AND in `getLead()`. A lead's address is its
  record id; no name or email ever goes in a link, and every lead's tab title
  is the same.
- **An unreadable database must never look like an empty list.** The reads
  return `{ ok: false, reason }`; the screens say the records could not be
  read.
- **`lib/crm/format.ts` imports nothing**, so its wording can be checked by
  `scripts/test-crm-format.mjs` with no site running. Times are Central.
- **`app/admin/not-found.tsx` exists so a missing lead does not fall through
  to the public 404**, which loads analytics.
- **A form fill is never a booked call; a booked call is never an
  engagement.** A lead's `stage` (where it is now) and `reached` (how far it
  got) change only through `crm_lead_action`, one fact per press, with the
  timeline entry written in the same transaction. Never infer one fact from
  another ("qualified" does not mean "call held"), and never move a lead
  because time passed. The counts are in `lib/crm/reports.ts`.
- **No CRM button emails anyone.** The lead page says so beside the buttons.
  `scripts/test-admin-outcome.mjs` checks that a press makes exactly one call,
  to the database.
- **Every CRM control is a form that posts**, to a route that checks the
  Origin and the session itself, validates what was typed, and answers with a
  redirect. A field that fails validation is left as it was and named; the
  fields that passed are saved.
- **`lib/crm/reports.ts` imports only `./format.ts`, by its full file name**
  (hence `allowImportingTsExtensions`), so Node can run both for
  `scripts/test-crm-reports.mjs`. Keep counting rules there, not in a page.
- **Write a Tailwind class out in full.** A class assembled from a variable
  (`${WIDE}:grid`) is never generated, and nothing warns about it.
- **A sentence a check must read is one string.** `{a} {b}.` renders as
  separate text nodes with comments between them; build the sentence in a
  template string instead.

## AIO

`robots.ts` names GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others
individually and allows each. Being cited in an AI answer arrives with an
implied recommendation. `Google-Extended` governs Gemini and AI Overviews only
and does not affect Search ranking.

`/llms.txt` is generated from the same content the pages use, so it cannot
drift. It leads with **identity disambiguation** — several public figures share
this name, one with a Wikipedia entry.

Facts must be extractable as complete sentences. A number in one element and its
label in another reaches a parser as two unrelated fragments — see the hidden
`sentence` field on `StatRow` (`components/kit/StatRow.tsx`). This is an accessibility fix that happens to be
an AIO fix; keep both properties when editing.

## Images

`public/media/` is populated by `scripts/download-media.sh`, which pulls all 155
files from the WordPress site. **Some of those originals exist nowhere else** —
if the IONOS hosting has been cancelled, they are gone. Check for a backup
before assuming a missing file can be re-fetched.

Nothing breaks when a file is absent: logo cards render the organization's name,
heroes fall back to navy, video blocks show a play button. Keep it that way.

## Films

The video behind "Watch Steve Speak" — the homepage `#reel`, the /speaking/ reel
and the first video on `/writings-media/` — is a film we host ourselves
(`closingRemarksFilm` in `content/media.ts`), played by `VideoEmbed` with a
`film` prop: the same poster and play button as the YouTube embeds, opening to
the browser's own player. **The video files are not in this repository and must
never be** — it is public and they are large. They live in the Vercel Blob store
`stevewelch-media`, connected to this project. Upload with
`vercel blob put … --access public`, under a new pathname each time; never
overwrite one in place (30-day cache).

Every other video is still a click-to-load YouTube embed (`VideoEmbed` with
`youtubeId`).

## The link-preview card

`app/opengraph-image.tsx` draws the picture a chat or a feed shows when a link
to the site is pasted: the homepage hero in miniature, with the stage
photograph. Steve chose it from three (2026-11-23). Every page's `og:image`
points at it, and it is built once, at build time (`○ /opengraph-image`).

- **Its words come from `content/`** — the name, the hero's heading and
  subhead, the address. None are written in the file.
- **It has its own copy of the homepage photograph**, because next/og cannot
  read WebP: `assets/card/<the hero's file name>.jpg`, made by
  `scripts/make-card-photo.mjs`. After changing `bfc.hero`, run that script,
  build, and look at the card. Until then the card is drawn without a
  photograph, by design: plainer, never showing the old one.
- **Under 600 KB, or WhatsApp shows no picture.** `lib/png.ts` repacks what
  next/og writes (755 KB down to under 500, the same pixels). A card that is
  still over is drawn without the photograph and the build says so.
- **Its Poppins is two TTF files in `assets/card/`**, converted from the ones
  next/font downloads, because next/og cannot read WOFF2 either.
- **To see it:** `npm run build`, then open
  `.next/server/app/opengraph-image.body` as a PNG.

## Design — "Built for Change"

Redesigned from scratch in September 2026 from a handoff packet (positioning,
homepage copy, design spec, asset manifest). The platform is **Built for Change:
AI, Leadership, and the Organizations That Adapt**, and the thesis the whole
site serves is **Purpose → People → Process, then AI amplifies everything** —
AI is the amplifier, never the foundation. Do not rewrite that into generic
AI-speaker copy.

- **Feel:** Steve's keynote deck — one idea at a time, large type, real
  photographs, minimal clutter. Stature from photography and proof, not claims.
- **Palette:** Steve's own mockup (2026-09-25) — ink navy `#06153d`, royal
  blue, white fading to pale blue. It replaced the old stevewelch.com teal-navy
  family on his instruction: "When ChatGPT handed you a color scheme, that is
  the color scheme I wanted." CTAs are `#0062f2` (white on it 5.21:1, and blue
  text on the pale tint 4.74:1); the mockup's `#0066fc` is kept for display
  type and marks, where it would fail 4.5:1 on the tint as small text.
- **Wordmark:** STEVE WELCH set in type (`components/Wordmark.tsx`), as the
  mockup draws it. The old lowercase SVG logos are unused.
- **Tab icon:** "SW" in the wordmark's Poppins ExtraBold, white on navy —
  Steve's choice of three (2026-11-18). `app/icon.svg` is the drawing;
  `app/favicon.ico` and `app/apple-icon.png` are made from it by
  `scripts/make-icons.mjs` and never edited by hand. They sit in `app/`
  itself, not in a route group, so every page gets them, `/admin` included.
- **Homepage hero:** light, per the mockup, with the stage photograph beside
  the copy. Its crop is a fixed offset, not a percentage; read the note above
  §2 in `app/(site)/page.tsx` before touching the copy's length, because the
  copy's height sets the photograph's scale.
- **"Built for the room"**, never "customized" or "tailored" — Steve's phrase
  for how every keynote is made, used everywhere the site describes it.
- **Type:** Poppins 400–800. `.display-xl` / `.display-lg` for slide-like
  statements; the h1/h2 scale is continuous (clamp).
- **Shape:** corners ≤6px, hairlines instead of shadows.
- **Primary CTA everywhere:** "Build Your Keynote" → `/contact/`, defined once as
  `site.cta`. No synonymous booking CTAs.

Every value resolves to the token block at the top of `app/globals.css`, and
pages are assembled from the kit in `components/kit/` plus
`components/primitives.tsx`. A new page reuses the kit; if it needs something
the kit lacks, add it to the kit rather than writing it inline — that is what
keeps the pages feeling like one site.

Every page is built the same way: a `PageHero`, sections opened by
`SectionHeading`, and a close — `ClosingCta` (the homepage's own final band)
or a `CtaBand` with the page's own question. The parts that carry rules:

- **`PageHero`** — type never sits on a photograph. The photo goes BESIDE the
  copy on navy (`image`), so a new picture never needs a contrast measurement.
  The old interior heroes each needed one, and one page never got it.
- **`CtaBand`** — its photograph is fixed and its 80% wash measured over that
  picture (all text 7.65:1 or better). There is deliberately no `image` prop.
- **`Breadcrumbs`** and **`FaqList`** — each renders the visible thing and its
  JSON-LD from one list, so markup can never describe what is not on the page.
  One `FaqList` per page.
- **`LogoStrip`** — sizes logos by their measured MARK, not the file, and crops
  each file to it. Measure a new logo's ratio from its pixels.
- **`lib/formStyles.ts`** — the one field style for all three forms: 16px text
  (iOS zooms below it) and a 3.41:1 border (WCAG's 3:1 for boundaries).

Only booking forms may call `trackInquiry` — it is the conversion the ad
spend is measured by. The Foundation form used to, until 2026-09-24.

**Base element styles must stay inside `@layer base`.** An unlayered CSS rule
beats a layered one regardless of specificity, so a stray `a { color: inherit }`
outside the layer silently overrides every Tailwind text-colour utility and
renders button labels invisible. It looks like a specificity bug and is not one.

**Nothing that matters may depend on JavaScript to become visible** — the
framework graphic's scroll reveal only ever hides content after JS has run and
only when it is off-screen (see `components/kit/FrameworkReveal.tsx`).

**Measure contrast with the text hidden** whenever type sits on a photograph.
Sampling with the text visible measures the glyphs' own antialiasing.

## Standing rules

- **Pointers, never secrets.** No keys or tokens in the repo. Record where a
  secret lives (Vercel env), not its value. Git history is forever.
- **Never invent a testimonial, a client logo, or a statistic.** This is a
  credibility document; one wrong claim costs more than the page earns.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
