# Website style review — 2 December 2026

## Hachipoo homepage and About

- Introduced Prajwal and Hachipoo in a personal, plainspoken voice drawn from the existing About page.
- Added an aligned “Our apps” feature for Dockside, using the latest user-supplied shelf captures.
- Kept the family story behind the name. Removed the emoji-heavy copy and the About help block.
- Matched the studio pages to the shared Geist typography, blue/violet palette, glass navigation and image shadows.
- Studio navigation now links to the app catalogue; the logo on studio pages returns to the homepage.

## Dockside feature presentation

- Replaced the feature carousel with broad image-led panels. Real app media alternates between the left and right, with original feature descriptions and icons retained.
- Applied the same split layout to drop zones, utilities, integrations and Customisability. Controls and settings are grouped under Customisability, with keyboard and drop-zone settings available in disclosures.
- Replaced the moving shelf strip with a vertical source selector and three complete current captures. Selection and visible-only automatic cycling crossfade without cropped shelf edges. Hover, keyboard focus, an explicit pause control and reduced motion all stop automatic cycling.
- Retained the latest user-supplied shelf captures with a device-pixel cap. Original screenshots are unchanged.
- Moved the light/dark comparison before the shelf selector and separated appearance from Customisability.
- Moved performance above reviews and publication logos inside reviews. The review strip dissolves and blurs at the edges with transparent masks, rather than opaque side panels.
- Restored the staggered blur entrance for Drag, Drop, Done, adjusted hero type spacing, and removed the laptop Apple mark.
- Kept metadata and search-syntax examples on one line, using local horizontal overflow only where needed on small screens.
- Removed the four duplicate Cling feature blurbs and the illustrative crossed-out pricing alternatives.
- Pricing now includes the requested 14-day money-back guarantee and Help & support link. The existing four integration cards and Add yours share one desktop row.
- Added the China flag to the reseller note and Ask us anything below the FAQ introduction.
- Retained the language strip for nine active locales and the supplied performance figures: 31 MB app size, under 70 MB idle memory and approximately zero idle CPU. These are supplied product figures, not measurements taken during this website review.
- Vimeo HD playback and the laptop-right hero remain intact.

## Nested-page review

- Audited all 29 pages using the shared site layout at desktop and mobile widths. The route-by-route results are in `website-style-audit-2026-12-02.json`.
- Confirmed Geist typography, one main region, one site header/footer, one page heading and no horizontal page overflow.
- Checked the homepage, About, integrations, features, privacy and Dockside pages in dark mode.
- Removed nested full-page layouts from the integrations app blocks. Their existing standalone URLs retain the shared page shell.
- Added the missing Contact and Roadmap page headings and corrected Roadmap’s metadata title.
- Aligned legal/article reading columns and heading scales; brought the 404 page into the shared layout.
- Kept the generated compact changelog and the Decap CMS interface in their dedicated layouts. The changelog is copied by the native release pipeline (`Releases/dockside_release.sh`) and is not a marketing page template.

## Validation

- Astro check: zero errors and zero warnings.
- Production build: 30 routes plus the generated 404 document; 31 HTML files.
- 44 interaction/regression tests passed.
- All changed source files passed ESLint. New components, styles and structural page rewrites passed Prettier checks.
- Built local media references were checked for missing files.
- Desktop/mobile panels, source selection, keyboard navigation, pause behaviour, the download dialog and theme styling were checked in the browser.
- Native app code, deployment and Git staging were not changed.

## Impeccable / getdesign.md refinement

- Installed Impeccable at ~/.codex/skills/impeccable. Its context launcher initially lacked an executable bit after archive installation; restored the bit for future turns and followed the documented direct-context fallback for this pass.
- Saved the public Apple analysis from getdesign.md to docs/design-references/apple.DESIGN.md. It is a reference document, not an installable skill package. PRODUCT.md and DESIGN.md record Dockside's own product truth, palette, Geist typography and user-approved presentation.
- Added a slow blue/violet atmospheric gradient across all shared-layout pages. Reduced motion keeps it still.
- Filled shelf previews with blurred light/dark macOS 27 wallpaper and gave other feature panels a blurred copy of their actual image, with crisp foreground captures.
- Balanced the native shelf image insets via a 950/164 display crop and proportional corners.
- Added category icons and a diminishing autoplay countdown that stops with the actual paused/hidden/reduced-motion state.
- Featured the embedded MacVince video above three remaining rotating reviews. Removed the divider above publication logos.
- Removed redundant section eyebrows, reduced duplicated adjacent section padding, and tightened the feature-links block.
- Improved link contrast on dark surfaces. Fixed the long tag heading with a readable label and overflow-safe wrapping.
- Responsive checks use emulated desktop/mobile Chromium viewports, not physical touch devices. No claim of physical-device gesture testing.

Wallpaper provenance: https://9to5mac.com/2026/06/08/download-the-official-macos-27-golden-gate-wallpapers-here/
Design reference: https://getdesign.md/apple/design-md
Skill source: https://github.com/pbakaus/impeccable
