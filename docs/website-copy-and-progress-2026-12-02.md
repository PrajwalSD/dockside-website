# Dockside copy, search and roadmap refinement

The product introduction, browser title and social preview now describe Dockside as a powerful, customisable native Mac file shelf and Dock companion. A new 1200 × 630 social image uses the current app capture and Geist. The introduction and SoftwareApplication/WebPage graph share product copy. UK English is consistent across marketing, guides and legal copy; original review quotations and code identifiers remain unchanged. HTML language is en-GB and Open Graph locale is en_GB.

The shelf-app guide answers how to choose the best shelf app for Mac, with practical criteria, links to features, pricing and setup, and an explicit developer perspective. FAQs cover requirements, pricing, device transfers and offline activation. FAQ schema uses the same answers as the page. The optional llms.txt summary was refreshed; it is not treated as a ranking mechanism. Social-image dimensions now read Astro's generated attributes correctly.

These changes follow Google's guidance on [generative AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) and [structured data](https://developers.google.com/search/docs/appearance/structured-data/sd-policies). They do not promise ranking, rich results or citations.

## Development dashboard

The dashboard is inside the roadmap section, directly above the Featurebase iframe. Six coloured cards show stable releases, completed GitHub issues, additions listed in the latest release, releases in the previous 90 days, completed Featurebase roadmap items and a human-readable last-release date. The last card includes the version and a Changelog button. Full notes render on the site as text, with a source link, keyboard focus handling and Escape to close. The separate summary and visible source notice were removed at the user's request.

GitHub pagination counts the entire stable release history, excluding drafts, prereleases and future publications. Completed issues exclude pull requests and closures marked not planned. New additions are counted only within the latest release's New Features section; an absent section hides that metric. Featurebase totals come from public SSR query totals rather than the first ten rendered cards. GitHub and Featurebase counts stay separate because they may overlap.

Public figures checked on 2 December 2026: 240 stable releases, 21 completed GitHub issues, 14 latest additions, 11 releases in 90 days; Featurebase has 98 done, 2 in progress, 1 next up and 3 backlog items.

Browser refresh runs on approach to the dashboard and while visible, with one-hour GitHub and fifteen-minute Featurebase caches. Opening the changelog requests a fresh check. A Netlify function reads only the public Featurebase page and returns counts; no Featurebase API key or private content is used. The same endpoint runs in Astro development. Builds refresh dated snapshots for initial HTML and offline/rate-limit fallback. Check dates remain available through card tooltips and accessible status text.

## Visual refinements

Roadmap links are buttons. Discussions / Ideas and the community card sit between roadmap and FAQs. The developer note uses a link icon. Header logo spacing is tighter; the review thumbnail softly colours the quote panel. Mobile search examples remain swipeable with their scrollbar hidden. Crisp's persistent mount stays outside document flow to prevent SDK markup adding space below the footer.

## Validation

The final follow-up layout uses three dashboard cards in one row: releases shipped since October 2024, additions in the latest release, and User Feedbacks Addressed. Version, relative release date, 90-day pace and the Changelog button share the release card. The feedback action sits inside its card in matching dark teal. The issues-completed card is removed. GitHub refresh now also uses a cached Netlify endpoint, avoiding per-visitor unauthenticated API requests; the hero retains its last checked version when upstream data is unavailable. All text reviews share one flowing row below YouTube, the Read all reviews button is removed, and MacVince's link/player start at 52 seconds.

Desktop, 390px and 320px views were inspected, including light/dark cards, modal reading and Escape/focus return. No horizontal page overflow was found. The footer and document bottom coincide with Crisp mounted. The public Featurebase endpoint returned all four expected counts. Unit coverage includes release eligibility, full-history counts, completed-state filtering, relative dates, release-note parsing and paginated Featurebase totals. The production build and generated metadata are checked before merging.

Existing CI failures were repaired: Node 18/20 jobs were removed because Astro requires Node 22.12+, unit tests now run in CI, nested worktrees are excluded from formatting, invalid documentation fence languages were corrected, and existing tracked formatting was normalised without changing behaviour.
