# Current shelf showcase

The gallery uses only the nine current native screenshots supplied by the user on 2 December 2026. All eleven source files, including two website references, are preserved unchanged in `src/assets/dockside-snaps/2026-12-02/originals`.

See [the screenshot catalogue](dockside-screenshot-catalogue.md) for every file's category, dimensions and analysis. `src/assets/dockside-snaps/2026-12-02/import-index.json` records original names, SHA-256 hashes and asset mappings; `src/data/shelf-showcase.ts` is the gallery data.

## Images

The nine originals are all 950 × 176 pixels. WebP copies in `public/recordings/shelves/current/` are lossless and pixel-identical to the source PNGs, at the original dimensions. There is no crop, stretch, upscaling, invented wallpaper or painted UI. Display width is capped at 384 CSS pixels and at the original 950 pixels divided by the current display pixel ratio, whichever is smaller. The cap updates when browser zoom or display density changes, and scrolling aligns to physical pixels.

The current System Info capture shows Memory, GPU and CPU. The earlier four-tile system example and all six obsolete strip crops have been removed from this gallery. The pre-existing material comparison below the gallery remains separate.

## Navigation and motion

`src/utils/shelf-strip.ts` uses one numeric position for the slow drift, chevrons, source buttons and keyboard navigation. Three identical image groups allow seamless navigation in either direction; only the middle group's images are exposed to accessibility. Wraps show identical pixels at the seam.

- Previous/Next and Left/Right move one example; repeated presses accumulate against the pending destination.
- Source buttons centre their matching capture. Only the supplied examples are navigation targets.
- Home/End select the first/last example. Source buttons announce the selected example after navigation. Repeated visual captions are omitted; the pills identify the examples.
- The loop moves at 14 pixels per second. Hovering the screenshots, keyboard focus, hidden documents and offscreen placement pause automatic motion. Clicking an arrow or pill gives a six-second reading interval, then scrolling resumes; pointer focus alone does not keep it paused.
- Reduced-motion preferences disable the drift and make explicit navigation immediate.
- Resize preserves the selected example; disconnect cancels animation frames, the one-shot resume timeout, observers and event listeners.

The Calendar capture contains a personal event title, as recorded in the catalogue. It is preserved unchanged in the local preview.
