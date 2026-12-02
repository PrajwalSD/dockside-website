# Website refinement completion — 2 December 2026

This pass completes the accepted website changes on `experiment/codex-revamp`; no native app files were changed.

- Separate pixel-perfect materials and customisability stories; native-outline shelf cutouts with soft shadows, colour ambience, icons, selection countdown, working pause and shelf entrance animation.
- Smaller, uncropped search preview with a quick transition; current Settings captures from the supplied `Dockside Snaps/new` folder, exported as WebP and sequenced with previous/next, direct selection and pause.
- Original-speed workflow video, trimmed to 6.6 seconds from 0.55s. Cropped only the unused upper wallpaper, preserved 2388×1200 pixels, H.264 CRF 18. Its 720px desktop presentation has a stronger downward shadow, no frame or inset rim.
- Compact featured review grid beneath the real MacVince video, true Newsreader italics, equal-height scrolling reviews and opposing publication flow.
- System theme, contrasting pricing/community cards, always-dark roadmap before FAQs, integrated feedback link, regional reseller card and simple developer integration note.
- Compact contact page, debugging/log guidance, community logos/buttons, wider guides and the requested horizontal blog cards.
- Wider searchable feature directory and clearer integration instructions. All feature inventory entries remain present.
- Simple 14-day refund policy linked from pricing, footer and terms, including Gumroad processing and the DIGITALYCHEE reseller clause. Updated device-transfer copy from the owner's supplied behavior.
- Contextual footer branding, closely grouped Dockside tagline, studio attribution, cropped elephant emblem and small stacked TryMacApps / Findly badges.
- Crisp's live DOM is mounted into an Astro-persisted host. Its styles survive route swaps, preserving the launcher and open chat without reconfiguring the SDK on every page.

## Verification

Browser checks covered desktop and narrow 320px / 390px layouts, contact, blog, article reading width, the feature directory, integrations, footer assets, hero assurances, video border removal, shelf fan entrance, settings selection, comparison keyboard controls and zero horizontal page overflow. Pause changes to the play icon, freezes the bar and preserves remaining time. The bar meets the selected rectangle at a measured 0px gap. Feature search filters the full inventory. Crisp remained visible after root → contact → blog → features → integrations navigation; an open chat survived navigation. Phone video uses the fullscreen presentation with a landscape request where supported; native OS orientation remains browser-dependent.

The earlier broad route audit remains in `website-style-review-2026-12-02.md`; this document records the later targeted pass, not a rerun of that older audit.

## References

- [Gumroad refund process](https://gumroad.com/help/article/190-how-do-i-get-a-refund), [Gumroad terms](https://gumroad.com/terms).
- [Crisp web SDK](https://docs.crisp.chat/guides/chatbox-sdks/web-sdk/npm/) and [Astro navigation/persistence](https://docs.astro.build/en/guides/view-transitions/).
- Footer navigation references reviewed: [Linear](https://linear.app/) and [Raycast](https://www.raycast.com/).

Final validation: 48 tests passed; ESLint and changed-file Prettier checks passed; Astro reported 0 errors, 0 warnings and 9 informational hints; the production build generated 31 pages. After the final compact-button adjustment, the product page had no horizontal overflow at 320px. The hero assurance rail stayed one line inside its left column. The final blog layout uses horizontal text-left/image-right cards, and the root-page footer retains studio branding.
