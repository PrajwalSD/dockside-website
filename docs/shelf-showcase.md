# Current shelf showcase

The gallery uses the nine current native captures supplied on 2 December 2026. Originals remain unchanged in `src/assets/dockside-snaps/2026-12-02/originals`; their lossless WebP copies remain unchanged in `public/recordings/shelves/current/`.

## Background-free presentation

`src/components/common/ShelfCapture.astro` draws each source at its original 950 × 176 coordinate system, clips to the native glass contour with SVG, then crops the SVG viewBox to the shelf. This removes the exterior wallpaper strip without altering the app pixels or approximating the entire screenshot with CSS border-radius. Warm file/app captures and the darker widgets have slightly different bounds. Antialiased vector edges scale with the page. A soft shadow follows the actual alpha outline.

The same component is used on the studio homepage, product panels and source selector. Shelf-only panels have no duplicated wallpaper backdrop. The wallpaper seen _through_ the glass is baked into the capture and remains; a native transparent-background export is required to change that.

The Recents + Clock source is already cropped before its right edge. Its clipping path leaves that end open rather than inventing a rounded end over the clock. A new complete source capture is needed for a true right-edge cutout of that one example.

## Navigation and motion

`src/utils/shelf-types.ts` selects complete three-shelf arrangements by category, using an opacity/blur crossfade rather than a scrolling strip. The selected category has an icon and countdown. Display width respects the native pixel budget; it updates on resize or density change.

- Source buttons and arrow keys select a category. Home/End select the first/last.
- The automatic preview advances every 6.5 seconds while visible.
- Hover, keyboard focus, hidden documents, offscreen placement and reduced motion pause automatic changes.
- Pause/Resume explicitly controls cycling. Manual selections announce their category.
- Disconnect removes timers, observers and listeners.

The Calendar capture's original personal event title is preserved.
