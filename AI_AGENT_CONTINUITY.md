# Dockside website continuity

Updated: 3 December 2026. Compact handoff for future sessions.

## Repository and status

- Repository: `/Users/prajwalshettyd/Developer/git/dockside-website`; remote: `PrajwalSD/dockside-website`.
- Astro 6, Tailwind, static output; Node **22.12+**. Production: `https://hachipoo.com`, hosted on Netlify.
- `/` is the **Hachipoo Apps studio**; `/dockside-app` is the **Dockside product**. Local preview: `http://127.0.0.1:4321`.
- Presentation baseline: **`c807b00`**, followed by automatic distribution/changelog updates through **`ebdd919`**. Earlier dashboard merges include `03fd714`, `0ab72d6` and `fbda518`.
- All requested website work was completed. No native application or Kandi edits were part of this work.
- Read `PRODUCT.md` and `DESIGN.md` for the established visual system. Reports under `docs/website-*2026-12-02*` provide detail, but include intermediate decisions. **The final state below supersedes their six-card dashboards and separate featured-review grids.**

## Final accepted dashboard — preserve this arrangement

Inside the **roadmap section, directly above the Featurebase iframe**, show **three coloured cards in one desktop row**; stack on phones:

| Card   | Content                                                                                                                 | Full-width action                                 |
| ------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Blue   | **Releases shipped (since Oct 2024)**; total; subtext `v2.9.39 · Today · 14 new` with live version/date/addition values | **Changelog**, opening the on-site release reader |
| Orange | **Releases in 90 days**; rolling count; **Regular fixes and refinements**                                               | **View GitHub Releases**                          |
| Teal   | **User Feedbacks Addressed** (exact user-requested label); completed Featurebase total; in-progress/next-up counts      | **Share an idea or report a bug**                 |

- Keep buttons equal-width, aligned at the bottom and tinted to match their cards. Cards have subtle colour-matched borders.
- Do not restore the issues-completed card, a separate new-features card, a separate latest-release summary or the visible source/refresh notice. Latest additions belong after the relative date in the first card.
- The hero has only its compact assurances/version row, including **Apple-notarised**, **Native**, **2+ years active**, and `v… (100+ releases)`; no dashboard there.
- Roadmap iframe remains dark, 680px desktop / 640px mobile. The remaining header action opens the full roadmap.

## Live data and changelog

- Site endpoints: `/api/development-status` for GitHub and `/api/roadmap-status` for Featurebase. Netlify functions serve production; `astro.config.ts` mounts the same handlers for local development. Preserve `netlify.toml` rewrites.
- GitHub source paginates the full release history, excludes drafts/prereleases/future publications, and parses the latest release's **New Features** list. Avoid counting fixes or repeated historical notes as new features. Completed-issue filtering remains in the data helper, although that card was removed.
- Featurebase uses **public SSR query totals**, not the first ten visible cards. No Featurebase API key or private content is used. Treat upstream markup changes as a fetch failure, not a zero count.
- Browser caches: GitHub one hour; Featurebase fifteen minutes. Refresh when the dashboard approaches view and periodically while visible. Opening Changelog requests a fresh check. Netlify responses are also cached.
- `npm run build` runs `scripts/update-development-stats.mjs` first. Tracked JSON snapshots provide initial HTML and last-known fallback when sources are unavailable/rate-limited. Never invent fresh timestamps or figures for failed reads. Tooltips/accessibility status retain provenance without a visible notice.
- Latest source snapshot during this session: **240 releases**, **11 in 90 days**, **14 latest additions**; Featurebase **98 completed, 2 in progress, 1 next up, 3 backlog**. These are dated observations, not constants to hard-code.
- The 3 December refresh saw **v2.9.40, 241 releases and 12 in 90 days**, with no structured feature list. `DevelopmentStats` has an explicit type independent of JSON inference: an empty notes array must not become `never[]` and break Astro checks. Empty notes show the release-source fallback in both initial HTML and the live reader.
- Changelog is a native dialog with full notes rendered as **plain-text DOM**, never raw remote HTML. Preserve Escape, focus return, scrolling and the source link.

## Other decisions that were repeatedly refined

- Feature panels now carry a stronger blurred copy of their own image across both columns. Dark mode uses brighter, more saturated ambient colours and lighter secondary text; phones fade the colour vertically. Keep crisp media separate from the blur, and preserve transparent shelf-only panels.
- The iMac frame switches to neutral charcoal grey in dark mode, including its bezel, chin, stand and foot. Keep the recording itself unchanged.
- Blog article metadata, title, intro, body and footer share a **1088px left-aligned article column**, with the uncropped lead image matching that width. This supersedes the earlier 800px reading measure; the user explicitly requested wider articles. Text, lead image, footer and back navigation share `--site-article-width` and remain fluid on smaller screens. All article images use stronger theme-aware downward shadows from `--site-article-image-shadow`; article prose is excluded from the generic media-shadow rule so this variable controls both hero and inline images. Metadata wraps by whole item. Back to Blog uses a single inline arrow/label. Related posts show three consistent cards with complete images, stacking on phones; hide an empty related section.
- Use `ArticleCallout.astro` with Markdown children for article notes and feedback links. Multiline raw HTML paragraphs/anchors in MDX created nested paragraphs, detached punctuation and a broken Garrat link. Keep punctuation in the same Markdown paragraph as its link. The shelf-app guide's roadmap copy now points to live status instead of a stale “coming soon” list; preserve UK spelling and factual comparisons.
- Geist for UI/body; Newsreader true italic for quotations. Preserve blue `#0161ef`, purple and navy. Follow system theme with a temporary manual override; respect reduced motion.
- **All text reviews share one flowing row directly below the featured YouTube review.** No separate three-card featured grid; no **Read all reviews** button. Keep real quotations and their spelling intact.
- MacVince review link: `https://www.youtube.com/watch?v=06Zn0NVoG2g&t=52s`; embed uses `?start=52`. Thumbnail colours softly spill into the quote side.
- Put **Discussions / Ideas** and the contrasting community card **between roadmap and FAQs**.
- Root footer stays Hachipoo-branded. Other pages use Dockside's icon/name, the nearby **one-line** tagline **By your Dock. By your side.**, then a small elephant + Hachipoo Apps link. Small light directory badges stack below with white fill removed by CSS. The tagline does not belong above the hero.
- Keep developer-integration help as compact text/link with a **link icon**; the earlier `</>` icon looked like stray markup. No full-width informational strips. Reseller information is a bounded card.
- Blog list: wide cards with **text left / edge-to-edge cover image right**, stacked on mobile. The user now explicitly allows cropping/zooming these decorative list images. A tiny static `ambientImage()` backdrop softly bleeds the image colours behind the text in both themes. Article images and related-post images remain complete/uncropped. Cards with no written excerpt use the first prose paragraph via `previewExcerpt`; skip headings and image-only paragraphs and cap the preview at a word boundary. Keep the article's own `excerpt` unchanged. Features: wide searchable category directory with native disclosures. Preserve integration examples and wrapping on phones.
- Studio homepage: remove the repeated Hachipoo Apps eyebrow and feature one large linked Dockside icon to the right of the introductory text. Keep the **original smaller icon + title layout in the Our apps card**; the user tried and then rejected a bigger card icon. The family-story section spans the same width as the community card. Homepage grid rules belong to `.studio-intro-featured`, not shared `.studio-intro`, which also appears on About.
- About uses the **first illustrated portrait**, generated from the user's supplied photo, displayed as a **round black-and-white avatar showing the head/beanie and a little shoulder**. The later abstract head-only version was rejected in favour of the first; the tight crop was then relaxed to CSS scale **1.22**. Source asset: `src/assets/images/prajwal-portrait.png`; Astro serves an optimised 45 KB WebP and CSS applies the circular crop and greyscale without changing the source. Generation prompt and provenance are in `docs/prajwal-portrait-generation.md`. Align the introduction beside the avatar on desktop and stack on phones.
- The Hachipoo Apps link beneath the product-footer tagline is a compact rounded badge with the pink elephant, tinted surface and border, and a small arrow. Keep light/dark hover and visible keyboard focus.
- Product video stays compact, with stronger downward shadow and **no white rim**. Do not reintroduce an inset clip that exposes the page background. Search preview is capped at 44rem; mobile syntax examples remain swipeable with their scrollbar hidden.
- Customisability uses 11 supplied settings screenshots in a fast controlled transition. Shelf groups fan from a stack on entry; comparison handle gives a one-time hint. Shelf progress line touches the selected rectangle's bottom and pauses with the timer.
- The privacy section keeps its existing layout. The requested card redesign was explicitly cancelled.
- Crisp persists through Astro navigation. Its SDK DOM lives in `#dockside-crisp-host`; preserve styles across swaps. The host is fixed with zero height so it cannot add empty space after the footer. Count direct host roots when checking duplicates; chat portals can legitimately add other `.crisp-client` nodes.

## Loading and motion performance

- `SplitFeaturePanel.astro` uses build-time `ambientImage()` from `src/utils/ambient-image.ts` for its colour wash: a cached, 96px-wide, single-frame WebP data URI. **Never use the original GIF as a CSS background.** That made three distant panels fetch about 17.55 MB of animated files on initial load despite their foreground images being lazy. Keep the full-quality foreground capture and the established light/dark colour bleed.
- `BasicScripts.astro` initialises controls at DOM ready, independently of video/iframe loading. Astro page swaps abort old page listeners, disconnect reveal/motion/intersection observers and cancel pending header work. Keep initialisation idempotent for the current body; reveal each target once without repeated synchronous layout measurements.
- Reviews, publication logos and language strips use `data-motion-surface`; their CSS animations start paused, then run only when visible, the tab is active and reduced motion is off. Preserve hover/focus pause rules. Shelf ambience follows its selector's existing `data-running` state.
- The off-screen iMac Vimeo iframe is lazy; the above-fold hero remains eager. Original video quality is unchanged.
- Settings screenshots advance every **1600ms** with a **160ms** crossfade. `ShelfTypeSelector` accepts delays of at least 1000ms; other carousels retain their existing delays. Preserve off-screen, hover, keyboard, explicit pause, tab-visibility and reduced-motion behaviour.
- Safari uses `viewport-fit=cover`, matching light/dark chrome colours and opaque **html AND body** backgrounds (`body.bg-page` overrides the otherwise-white `.bg-page` base). The initial `795b77f` root-only fix was live but the user still saw a white strip; matching only html/meta left Safari's body-colour fallback white. Keep both computed backgrounds tied to `--site-chrome`, with decorative gradients above them. Respect `env(safe-area-inset-*)` for content and both desktop/mobile sticky-header offsets. Theme-colour metadata follows manual theme selection and Astro navigation as well as the system. iPhone browser chrome still needs verification on a real device; a desktop responsive viewport cannot emulate it.
- The user also reported the strip after the body-background fix `111dbf5`. `Layout.astro` now renders `.site-chrome-fill`: a full-width fixed, opaque, blur-free surface at the top edge, coloured by `--site-chrome`. Its first 12px plus the safe-area inset are solid; a 20px masked fade joins the decorative background without a seam. This addresses WebKit's viewport-edge sampling (`LocalFrameView::fixedContainerEdges`), which the inset pill header and oversized negative-z animated atmosphere do not reliably qualify for. Preserve the fill through Astro swaps and theme changes; do not replace it with another meta-only fix. Local browser checks cover colour, geometry, menu interaction and navigation, not physical iPhone chrome. No iOS simulator runtime is installed.

## Copy, product facts and search

- Use **UK English**: customisable, customisability, behaviour, colour, favourite, Apple-notarised; **licence** as a noun. Preserve API identifiers, URLs and verbatim reviews.
- Shared title: **Dockside — Powerful & Customisable Shelf App for Mac**. Intro/social/schema identify a native file shelf and Dock companion for files, folders, links, apps and text, with screenshots/downloads, folder monitoring and drop zones.
- Supplied facts: macOS 13+, free 14-day trial, **$5.99 USD lifetime**, up to three Macs, updates/support included. Licence moves automatically to a new device without deregistration. Shelf works offline after activation; activation requires internet.
- Supplied performance figures: 31MB app, under 70MB idle memory, approximately zero idle CPU. Support replies: 24–48 hours. These are owner-provided, not measurements made here.
- Refund policy includes the 14-day direct-purchase guarantee and **DIGITALYCHEE** clause: reseller refunds follow the original store's terms/process. Preserve the official reseller links.
- HTML language `en-GB`, Open Graph `en_GB`. Intro, metadata and SoftwareApplication/WebPage schema share product data. FAQ schema uses the same answers as visible FAQs.
- New social image is 1200 × 630. Astro image dimensions come from generated `attributes`, not top-level `width`/`height`.
- Existing shelf-app guide now answers how to choose the best shelf app for Mac, links features/pricing/setup, and discloses the developer perspective. Keep claims accurate and crawlable; do not add fake rankings, review totals, keyword-stuffed pages or promises of search/AI placement. `llms.txt` is supplementary, not a ranking mechanism.

## File map

| Area                          | Main files                                                                                                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product page / hero / reviews | `src/pages/dockside-app.astro`, `src/components/widgets/Hero2.astro`, `Testimonials.astro`                                                                            |
| Dashboard / embed             | `src/components/common/DevelopmentProgress.astro`, `RoadmapSection.astro`                                                                                             |
| Runtime + source reads        | `src/utils/github-progress.ts`, `github-progress-source.mjs`, `featurebase-progress.mjs`, `development-stats.mjs`; `netlify/functions/`                               |
| Snapshots / refresh           | `src/data/development-stats.json`, `featurebase-stats.json`; `scripts/update-development-stats.mjs`                                                                   |
| Product facts / FAQs / SEO    | `src/data/docksideProduct.ts`, `docksideFaqItems.ts`; `src/components/seo/`; `src/config.yaml`; `public/llms.txt`                                                     |
| Social asset                  | `src/assets/images/dockside-social.png`; regenerate via `node scripts/generate-social-card.mjs`                                                                       |
| Shared presentation           | `src/assets/styles/breather.css`, `studio.css`; `src/components/widgets/Footer.astro`                                                                                 |
| Shelf / media                 | `ShelfCapture.astro`, `ShelfShowcase.astro`, `SplitFeaturePanel.astro`, `SettingsDemo.astro`, `SearchDemo.astro`, `PerformanceDemo.astro` in `src/components/common/` |
| Crisp                         | `src/components/CrispWidget.astro`, `src/utils/crisp-navigation.ts`                                                                                                   |

## Verification and workflow

- 3 December presentation refinements: full checks and the 31-page build passed; previews covered 1280px desktop, 390px and 320px phones, both themes, full related-card images, metadata wrapping and working back navigation. No page-level horizontal overflow was found on the checked layouts.
- Performance regression coverage: **64 unit tests**, including tiny single-frame backdrops, DOM-ready controls, Astro lifecycle cleanup, visible-only decoration and the faster settings countdown. Full checks include Astro, ESLint and Prettier; builds cover 31 pages.
- Studio/blog/profile pass: **68 total unit tests** after adding article-preview extraction and browser-theme coverage. Checked 1280px desktop, 390px and 320px layouts; root family-story/community edges match, the original card icon is restored, every blog card has preview text, the footer badge has keyboard focus, and the About avatar is round/monochrome. No horizontal overflow or browser console errors were found on the checked pages. Root body margins stay contained with `display: flow-root` to keep the background painted to the top.
- Browser checks covered desktop, 390px and 320px, light/dark mode, no page-level horizontal overflow, dialogue Escape/focus return, one flowing review row, and footer bounds with Crisp mounted. Both production data endpoints returned HTTP 200 with real counts.
- Commands: `node --test tests/*.test.mjs`, `npm run check`, `npm run build`. Use meaningful checks for the change; documentation-only edits need formatting/link checks rather than rebuilding the app.
- Builds update tracked snapshot timestamps. Inspect that diff; do not leave incidental generated timestamp-only changes or overwrite user changes. Refresh snapshots intentionally when needed.
- CI uses Node 22 and runs tests; Node 18/20 were incompatible. ESLint/Prettier ignore nested `.claude/worktrees/`. Some old documentation fences were corrected so full formatting checks pass.
- Work in this website directory explicitly; the chat's environment may default to native Dockside. Check current branch/status first and preserve concurrent edits. User authorised committing, merging and pushing this work to `main`; do not re-ask for the same approval within this task.
