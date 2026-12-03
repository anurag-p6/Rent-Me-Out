# Task: Build a Dynamic HTML Pitch Deck for This Project

You are a senior engineer and pitch-deck designer. Build a polished, animated,
self-contained HTML presentation for this repository: a rental platform that uses
**RWA (Real World Asset) tokenization and smart-contract escrow** to fix India's
rental problems.

Work in phases and **STOP for my approval after Phase 2.**

---

## Story Flow (follow this order exactly)

| # | Slide | Purpose |
|---|-------|---------|
| 1 | **Title** | Project name, one-line pitch, tagline, team placeholder |
| 2 | **The Problem (city metrics)** | Hard numbers across Indian cities, so the audience feels the pain |
| 3 | **The Solution** | How the product fixes each pain point, mapped one to one |
| 4 | **System Architecture** | Animated layered diagram of the real system from this repo |
| 5 | **How It Works (flow diagram)** | Animated end-to-end journey: listing → verification → escrow → rent → move-out → refund |
| 6 | **Business Model** | How we make money: a small cut from each property listing, plus an interactive revenue calculator and a closing line |

---

## Verified Data: use ONLY these numbers on the Problem slide

Never invent or "round up" statistics. If a city has no data below, don't show a number for it.

### Money locked in security deposits (NoBroker study)
| City | Deposits locked |
|------|-----------------|
| Mumbai | ₹41,156 crore |
| Bengaluru | ₹31,628 crore |
| Delhi-NCR | ₹24,054 crore |
| **Six largest metros (total)** | **₹1.26 trillion** |

### City-level pain points
- **Bengaluru:** 75% of surveyed tenants gave up a property they liked because they couldn't arrange the deposit (NoBroker)
- **Bengaluru:** landlords often demand **10–12 months' rent** as a deposit (Business Today, Nov 2024)
- **Bengaluru:** one tenant got back only **₹19,604 of a ₹1,00,000** deposit (Business Today, Jul 2026)
- **Chennai:** **11%** of tenants said they never got their deposit back (NoBroker)
- **Gurugram:** tenants lost **₹70,000** after a broker pocketed their rent and they were forced out (Business Today / The Tribune, Jun 2026)
- **Delhi (coaching hub):** in a survey of ~400 students, **~150** said previous landlords never returned their deposit (Newslaundry, Aug 2024)
- **India-wide:** deposits rose **20% in a single quarter** (Jan–Mar 2024, NoBroker)
- **India-wide:** there is **no national cap** on security deposits, because laws vary by state (Business Standard, May 2026)

### Global context (optional, one line at most)
- US FTC: ~65,000 rental scams reported since 2020, ~$65M lost, many starting from fake listings

### Sources (put these in a small "Sources" footer on slide 2, and in speaker notes)
- https://wb.rentok.com/case-study/security-deposits-the-hidden-cost-of-renting/
- https://www.businesstoday.in/latest/trends/story/rs1-lakh-deposit-rs19604-returned-bengaluru-tenant-alleges-massive-deduction-by-landlord-542774-2026-07-14
- https://www.businesstoday.in/latest/trends/story/we-lost-rs70000-overnight-gurgaon-tenants-allege-eviction-after-owner-broker-dispute-535034-2026-06-06
- https://www.newslaundry.com/2024/08/10/high-rent-narrow-rooms-is-landlord-broker-nexus-behind-delhi-coaching-hub-crisis
- https://www.business-standard.com/finance/personal-finance/security-deposit-not-refunded-by-landlord-experts-explain-tenants-options-126051100815_1.html
- https://ftc.gov/news-events/data-visualizations/data-spotlight/2025/12/rental-scams-hit-home-65-million-reported-losses

---

## Phase 1: Understand the Repo

Read the README, folder structure, smart contracts, backend, frontend, database
schemas, APIs, config, Docker/CI and deployment files. Then write
`presentation/PROJECT_SUMMARY.md` covering:

1. One-line pitch
2. Every feature that actually exists in the code
3. Tech stack by layer: Frontend / Backend / Smart Contracts / Blockchain network / Storage (IPFS, DB) / Auth & KYC / Oracles / Payments
4. Every component, and the exact data flow between them
5. Smart contract names and their key functions (escrow, lease NFT, property token, rent payment, dispute, fees)
6. **How fees are implemented in code**: look for listing fees, platform fees, escrow fees and commission percentages. Record exact values and file locations.

**Rules:** Only list technology that's in the code. Mark anything uncertain `[TODO: confirm]`.

---

## Phase 2: Propose the Outline (then STOP)

For each of the 6 slides, show me the headline, the bullets (max 4, max 10 words each),
the visual, and the animation. **Wait for my "go ahead."**

---

## Phase 3: Build It

### Output
- One self-contained file: `presentation/index.html`
- Hand-written inline CSS and JS, and inline SVG for all diagrams and charts. No build step, no external images.
- Must work offline when opened by double-click

### Slide-by-slide requirements

**Slide 1: Title**
- Big bold project name, with a one-line pitch about safe, transparent renting backed by on-chain escrow
- Subtle animated background (slow gradient blobs or a faint grid)

**Slide 2: The Problem**
- Hero stat: **₹1.26 trillion** locked in deposits, counting up from 0
- **Animated horizontal bar chart** (SVG) of Mumbai / Bengaluru / Delhi-NCR deposit amounts, with bars growing in
- 3–4 **city cards** (Bengaluru, Chennai, Gurugram, Delhi) with one punchy stat each, entering staggered
- Optional: a stylized SVG India outline with glowing pins on these cities. Hovering a pin shows its stat.
- Small sources footer

**Slide 3: The Solution**
- Two-column "Problem → Fix" layout. Each row animates from a red pain chip to a green fix chip:
  - Landlord holds the deposit → **Smart-contract escrow** holds it
  - Unfair deductions → **On-chain move-in/out reports + multi-sig release**
  - Broker/fake-owner fraud → **Ownership verified via tokenized property (RWA)**
  - Fake/duplicate listings → **One property token = one active listing**
  - No proof in disputes → **Immutable lease NFT + payment history**
- Only include fixes that exist in the repo. Mark planned ones with a "Roadmap" badge.

**Slide 4: System Architecture**
- Hand-crafted SVG, laid out in layers: **Users (Tenant / Landlord) → Frontend → Backend/API → Smart Contracts → Blockchain + Storage (IPFS/DB) → External (KYC, oracle, payment gateway)**
- Use the real component names from Phase 1
- Animation: layers appear one by one, connection lines draw themselves (stroke-dashoffset),
  then glowing data packets travel along the arrows
- Hovering a node highlights its connections and shows a 1–2 line tooltip on its role

**Slide 5: How It Works (flow diagram)**
- A horizontal timeline/swimlane with three lanes: **Landlord | Platform/Smart Contract | Tenant**
- Steps reveal **one per key press** before advancing:
  1. Landlord lists the property, which is verified and tokenized (RWA)
  2. Tenant discovers the property and completes KYC
  3. Lease is signed and minted as an NFT
  4. Deposit is locked in escrow (never touches the landlord)
  5. Monthly rent is paid to the verified owner's wallet
  6. Move-out inspection, with condition reports compared
  7. Deposit is auto-released or sent to dispute resolution
- A small animated "₹ coin" moves between lanes to show where the money is at each step

**Slide 6: Business Model**
- Headline: we make money with a small cut from each listing. Fair for owners, free safety for tenants.
- Revenue stream cards (use the real fee values from Phase 1; otherwise show `[X]%` placeholders and ask me):
  - **Listing commission:** a small % of the first month's rent when a listing converts
  - Optional, only if in the code: escrow service fee, premium/featured listings, verification fee
- **Interactive revenue calculator** with sliders for:
  - Listings per month
  - Average monthly rent (₹)
  - Commission %
  - It shows monthly and annual revenue, animated live as sliders move. Use ₹ and Indian number formatting (lakh/crore).
  - Label it clearly as an **illustrative projection**, not actual results
- Comparison chip: traditional broker fee (typically about one month's rent; mark `[TODO: confirm]`) vs our small cut
- Closing line + repo link + "Thank you"

### Navigation & interactivity
- ← → / Space / PageUp-PageDown / swipe to navigate
- Top progress bar, `n / 6` counter at bottom-right
- `F` fullscreen, `O` overview grid, `N` speaker notes (3–5 talking points per slide, including sources)
- URL hash per slide (`#4`)
- Animations replay every time a slide is entered
- Respect `prefers-reduced-motion`

### Visual design
- Dark theme (deep navy/near-black) with a **trust-themed accent gradient** (emerald → teal), plus red only for "problem" elements
- Use a system font stack, with huge headlines and light body text
- Glassmorphism cards used sparingly. Generous whitespace. **Max ~40 words visible per slide.**
- 16:9 layout that scales to any screen and stays readable on a projector
- Quality bar: an Apple keynote or Stripe page, not a template

---

## Phase 4: Verify & Deliver
1. Cross-check every number on slide 2 against the Verified Data section. **No other statistics allowed.**
2. Cross-check slides 4–6 against `PROJECT_SUMMARY.md`
3. Test navigation, step reveals, hovers, calculator, and that there are no console errors
4. Add `@media print` so Ctrl/Cmd+P → Save as PDF gives exactly 6 clean pages, with animations in their final state
5. Report back with how to open it, the shortcuts, and every `[TODO: confirm]` I need to fill in