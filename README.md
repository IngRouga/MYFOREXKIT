# MyForexKit

Static, framework-free multi-page website for MyForexKit — an independent
toolkit for forex traders (calculators, trading sessions, prop firm
comparison, a blog). Plain HTML/CSS/vanilla JS, no build step, no backend.
Deployed as a static site (GitHub Pages) at **myforexkit.com**.

## How to work on this project

**Make one isolated change at a time.** This codebase has been built
incrementally with a strict rule: when asked for a specific change (e.g.
"just the header" or "just the blog"), touch only the files that change
requires and leave everything else byte-for-byte identical. Don't take
the opportunity to "also improve" unrelated things, rename things, or
restructure files unless explicitly asked. When in doubt, diff before
and after and confirm nothing outside scope changed.

**Never invent data.** Prop firm listings, statistics, testimonials, etc.
must never be fabricated placeholder content (no "Firm A / Firm B"). If
real data isn't available yet, show an honest empty state instead.

**Keep the design language consistent.** Deep navy (`--navy: #0A1120`),
white, electric blue (`--blue: #2B6BFF`), green/red used sparingly for
market state. Manrope for headings, Inter for body, JetBrains Mono for
data/numbers. Generous whitespace, soft shadows, refined borders — premium
fintech SaaS feel (Stripe/Linear-ish), not a forex-guru/signals-seller
aesthetic.

## File structure

```
/index.html                     Homepage
/css/styles.css                 Single shared stylesheet for the whole site
/assets/logo.png                Brand logo

/js/calculations.js             Pure calculation engine (see below) — no DOM code
/js/calculations.test.js        Node-runnable unit tests: `node js/calculations.test.js`
/js/i18n.js                     EN/FR translation dictionary + language switching
/js/components.js               Injects shared <header>/<footer> into every page
/js/auth.js                     Optional client-side "accounts" (localStorage-backed demo)
/js/blog-data.js                Blog CMS data layer (localStorage-backed demo)
/js/admin-auth.js               Local passcode gate for /admin/blog (NOT real security)

/tools/index.html                    Tools directory
/tools/lot-size-calculator/index.html
/tools/risk-calculator/index.html
/tools/trading-sessions/index.html

/prop-firms/index.html          Prop firm comparison (currently an honest empty
                                 state — no real firm data connected yet)

/account/sign-in/index.html
/account/create-account/index.html
/account/forgot-password/index.html
/account/profile/index.html     Optional account UI (see Known limitations)

/blog/index.html                Public blog listing (reads published articles)
/blog/post/index.html           Single article template (?slug=&lang=)
/admin/blog/index.html          Admin dashboard: list/create/edit/delete articles
/admin/blog/editor/index.html   Article editor: title, slug, body, tags, EN/FR,
                                 Save Draft / Publish Now / Delete
```

Every page follows the same pattern: a `<div id="mfk-header"></div>` and
`<div id="mfk-footer"></div>` placeholder, then at the bottom:

```html
<script src="<path-to-root>/js/i18n.js"></script>
<script src="<path-to-root>/js/auth.js"></script>
<script src="<path-to-root>/js/components.js"></script>
<script>MFKComponents.mount("<path-to-root>/");</script>
```

`MFKComponents.mount(root)` injects the header/footer HTML and wires up
the language toggle, sign-in state, etc. `root` is the relative path back
to the site root (`"./"` from `/index.html`, `"../../"` from
`/tools/lot-size-calculator/index.html`, etc.) — get this wrong and the
header will 404 on its asset/link paths.

## The calculation engine (`js/calculations.js`)

Pure functions only, no DOM access, so they're unit-testable with plain
Node (`node js/calculations.test.js`, no test framework/deps required).
Currently implements:

- `computeLotSize({accountBalance, riskPercent, stopLossPips, pipValuePerLot})`
- `computeRisk({accountBalance, riskPercent})`
- `computeSessions(date)` — Sydney/Tokyo/London/New York open/closed status
- Pip value / currency conversion helpers, keyed off a `PAIRS` table
  (includes XAU/USD with its own contract size)

DST handling for trading sessions uses `Intl.DateTimeFormat` with real
IANA time zones (`Europe/London`, `America/New_York`, etc.) — **never**
a hardcoded UTC offset, since that breaks twice a year.

FX rate handling: the engine never invents an exchange rate. If a pair's
quote currency differs from the trader's account currency, the relevant
function returns `needsRate: true` and the UI prompts for a rate instead
of guessing one. This is the integration point for a real live FX-rate
provider later.

Any new calculator logic should follow this same pattern: pure function
in `calculations.js`, unit tests added to `calculations.test.js`, then
wire it up in the relevant tool's HTML/inline script.

## i18n (`js/i18n.js`)

Flat key → string dictionary for `en` and `fr`. `MFKi18n.t(key)` looks up
a string; `data-i18n="key"` on any element gets its `textContent` replaced
on `applyTranslations()`, which is called automatically after
`MFKComponents.mount()` and whenever the language toggle is clicked.
Language choice persists in `localStorage` (`mfk_lang`) and applies across
page loads. **Never translate the brand name "MyForexKit"** or currency
pair codes (EUR/USD, XAU/USD, etc.).

When adding new UI text: add the key to both the `en` and `fr` blocks in
one edit, then reference it via `data-i18n` (static text) or `MFKi18n.t()`
(text built dynamically in JS, e.g. inside template literals).

## Known limitations (by design, flagged in code comments)

This is a **static site with no backend**. Two features are implemented
as client-side-only demos, clearly commented as such in their source:

- **`js/auth.js`** — "accounts" are stored in `localStorage` on one
  browser. There's no real password hashing, no email delivery, no shared
  database. Fine for demonstrating the optional-account UX; needs a real
  auth backend (own API, Auth0, Supabase, etc.) before handling real
  credentials.
- **`js/blog-data.js`** — the blog CMS is also `localStorage`-only.
  Articles created in `/admin/blog` exist only in that browser; other
  visitors won't see them, and search engines can't crawl content that
  never exists as a deployed HTML file. The admin panel has an
  **Export JSON** and a **Download sitemap.xml** button as a stopgap —
  export the article data and commit it, or better, replace this data
  layer with a real backend/headless CMS + a build step that generates
  static article pages.
- **`js/admin-auth.js`** — the `/admin/blog` passcode gate is a
  `localStorage` check, not real authorization. Anyone with devtools can
  bypass it. Do not treat this as protecting the admin panel in
  production.

If asked to make either of these "production-ready," that means wiring
to a real backend — say so explicitly rather than quietly upgrading the
localStorage approach to look more legitimate than it is.

## Testing

```
node js/calculations.test.js
```

Runs the full suite for the calculation engine (pip values, lot sizing,
risk math, DST-safe session logic). Add tests here for any new pure
calculation logic — this file has no dependencies, just plain `assert`.

There's no test runner for the UI/DOM code (i18n, components, blog
CMS) — those are verified manually in-browser.

## Deployment

Static files pushed to the `IngRouga/MYFOREXKIT` GitHub repo, served via
GitHub Pages at myforexkit.com. No build step — what's in the repo is
what's served, so file paths and relative links must be correct as-is
(this has been a recurring source of bugs: verify `root` paths in
`MFKComponents.mount()` calls and `<script src>` paths whenever adding a
new page, especially at a new folder depth).
