# Dockside / Hachipoo visual system

## Identity and references

Geist Variable is the display, body and UI face. Keep Dockside blue #0161ef, purple #6d28d9, midnight #030620, ink #101010 and white. getdesign.md's Apple analysis informs image hierarchy and restraint; do not adopt Apple's typeface or replace Dockside colours. Reference: docs/design-references/apple.DESIGN.md. Impeccable is installed globally for refinement and review.

## Surface modes

The homepage and product page persuade with real app media. Features, integrations, usage guides, blog and legal pages prioritise reading and navigation. Keep one h1, a shared navigation/footer and clear headings on each page.

## Layout and rhythm

Use one shared section space of 48–72px, with tighter spacing between related groups. Avoid doubling adjacent top/bottom padding. Product panels use aligned text and media columns, alternating sides. Stack on mobile using minmax(0,1fr), with min-width:0 on children. Never let a no-wrap control rail define a parent grid's minimum width.

## Type and controls

Body text is 16–17px with 1.6–1.8 leading. Secondary control labels are at least 14px where practical. Display tracking never tighter than -0.04em. Section headings share a role-based scale. Remove redundant eyebrow labels. Blue marks actions and selected controls; violet provides atmosphere. Keyboard focus remains visible and target sizes remain comfortable.

## Imagery and depth

Use real captures from public/recordings/shelves/current for shelf examples. Preserve originals. ShelfCapture.astro clips the original bitmap to its native glass outline using SVG geometry, with transparent space outside the shelf and no wallpaper backdrop around shelf previews. Keep the wallpaper visible through the captured glass itself; removing that baked-in content needs a new native capture. The Recents + Clock capture has a complete rounded right edge and uses the same closed outline as the other cool-toned captures; do not leave a square-ended clipping exception. Cap rendering by device-pixel budget. Other app screenshots remain crisp over a softly blurred copy of the same image. Keep image shadows soft and offset; navigation has a subtle hairline.

## Motion

The hero has a staggered blur entrance. Shelf categories may cycle when visible, with icons, explicit selection, pause and a diminishing countdown. Hover, keyboard focus, hidden tabs and reduced motion stop cycling. Review and publication strips fade at edges into transparency. Background colours drift slowly using transforms; reduced motion presents a still gradient.

## Content and scope

Preserve product facts and the user's original content. Keep controls and settings under Customisability. Feature the MacVince review video above remaining reviews. Pricing shows the lifetime purchase, device/update/support/maintenance benefits and the requested 14-day money-back guarantee; no invented competitor price cards. No native app edits or deployment unless separately requested.

## Final refinement decisions

The site follows the browser's system theme, with a temporary manual override. The roadmap remains dark. The first pricing card and main community cards contrast with the page theme. Root-page footer branding belongs to Hachipoo Apps; other pages feature Dockside, its app icon and the one-line tagline “By your Dock. By your side.” The studio link retains the elephant logo. Small directory badges stack beneath that column; CSS removes their white fill without modifying the supplied marks.

Quotes use Newsreader's true italic face; other type remains Geist. Featured quotes appear together below the video. Publication and review marquees travel in opposite directions. Shelf countdowns sit flush on the selected tab's bottom edge and freeze on pause. Native shelf groups fan into place on first entry; the comparison handle gives an interruptible one-time hint. Reduced motion disables those animations. Settings use the supplied current captures in a quick controlled transition instead of the old GIF.

Blog index cards place text on the left and an uncropped image on the right, stacking on phones. Articles use one left-aligned 1088px column, with the uncropped lead image, text, footer and back navigation aligned to that same width. Keep the column fluid on smaller screens and use the shared, more prominent downward image shadows in both themes. Related posts use three consistent cards with complete images and stack on phones. The feature directory uses a wider surface, category links, native disclosure groups and search; integration examples wrap on phones. Keep all underlying feature and guide content.

Feature panels carry a stronger image-derived colour wash across both columns, with brighter ambient colours and lighter secondary text in dark mode. Shelf-only panels retain their transparent backgrounds. The iMac frame uses neutral charcoal grey in dark mode.
