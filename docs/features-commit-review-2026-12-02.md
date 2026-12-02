# Features page review - 2 December 2026

Reviewed the latest 100 commits in the native Dockside repository, from `710e92ce` (2026-09-19) through `5614682e` (2026-12-02).

Method: read every commit subject, inspect changed-file lists and added user-facing strings in the Swift patches, then verify the capabilities below in committed HEAD source. Merge commits and maintenance changes are not presented as separate product features. The native working tree contains other in-progress changes; those changes were not used as feature evidence and were not modified.

## Feature changes and source evidence

| Website change | Representative commits | Committed implementation checked |
| --- | --- | --- |
| World Clock, Apps sources, Calendar and current system modules | `3e2722f0`, `32dbc980`, `cb4fd836`, `5e3427c2`, `e835ca19` | `Parameters.swift` source modes; `PreferencesPanelView.swift` Clock configuration; `ScreenshotsAndDownloadsWindowController.swift` module views |
| Configurable hover actions and privacy locks | `b3f489de`, `11822dcf`, `4e80d713`, `c81f5a84` | `ShelfHoverFileAction`, `ShelfPrivacyLockStore` and `IconImageView` interaction gates |
| Search sources, Recents, favourites, filters, cloud downloads, bulk actions and Bin confirmation | `3652570e`, `e51c4970`, `df713f18`, `df7d484e`, `5614682e` | `ShelfSearchLibrary.swift` source tabs, time ranges, result actions and removal confirmation |
| Scrollable PDF/Office previews, folder/stack navigation and expanded lists | `c5830172`, `d397c7ca`, `96045a3e`, `df7d484e` | `IconImageView.swift` document previews and main-controller list layouts |
| OCR and image conversion | `5ab66b19`, `bb3ddff7`, `3e2722f0` | `ShelfFileUtilityRunner.extractText`, Vision recognition, conversion and hover/menu actions |
| Folder cleanup and more reliable Recents | `32dbc980`, `cb4fd836`, `41c13110`, `9b794098` | Folder cleanup age/extension settings; `ShelfRecentFileActivity.swift` discovery and deduplication |
| Independent layout, glass blur, normal/gradient tint | `c5830172`, `70c4a860`, `a2ec4bfa` | Independent layout help, tint style enum and separate blur settings |
| Profiles, import/export, managed backups and recovery copies | `6212a020`, `400bb1f1`, `89095df3`, `ffc7dec4` | Profiles and backup settings with explicit exported-field exclusions |
| Drop/Grid Shelf coverage and missing manual references | `5614682e`, `400bb1f1`, `849c0221` | Drop Shelf gesture/style/monitor/tuck help, Grid Shelf creation and Shelf Library; Drop missing-item ownership |

## Accuracy decisions

- Keep the existing three Files-area and eight drop-zone limits; the constants confirm them even though some older help text still says four drop zones.
- Advertise OCR now: the old inventory note incorrectly said it was unconfirmed.
- Describe privacy locks as presentation controls, without encryption claims.
- Explain Cling and Spotify requirements beside the affected features.
- Keep gated Toggles and disabled Continuity Camera out of the public inventory.
- Keep pure crash, performance and lifecycle fixes out of the feature count. No numerical speed or resource-use claims were added.
- Preserve the existing grouped feature table and mobile cards. The inventory now has 13 sections and 178 rows.

## Validation

- 178 inventory rows and 13 unique sections; all referenced Tabler icons resolve.
- All sections expand/collapse on desktop. Mobile collapsed rows now stay hidden despite card display utilities; opening Apps & widgets shows exactly its six cards, then collapsing hides them again. No mobile page overflow.
- Shelf carousel resumes automatically six seconds after a pointer selection, even with the selected pill still focused. Screenshot hover and keyboard focus retain their pauses.
- 28 JavaScript regression tests passed. Astro check: zero errors and warnings, with 40 existing hints. Production build: 30 pages.

## Commit register

| # | Commit | Date | Subject |
| --- | --- | --- | --- |
| 1 | `5614682e` | 2026-12-02 | — auto mm — |
| 2 | `df7d484e` | 2026-12-01 | — auto mm — |
| 3 | `2fa2712d` | 2026-12-01 | [RN][F] Fixed a bug where the search panel was dismissing itself after an action inside the search results |
| 4 | `96045a3e` | 2026-12-01 | [RN][F] Massively improved the cards design in the list view when expanded. |
| 5 | `637855f7` | 2026-11-30 | — auto mm — |
| 6 | `c5830172` | 2026-11-30 | [RN][F] Scrollable previews for documents on shelf. [RN][F] You can now run Dockside independent of Dock, for users who use Dock alternatives. Integrations coming soon... |
| 7 | `ffc7dec4` | 2026-11-30 | [RN][F] Resolved all of the edge-case related app crashes reported by the users. Thanks |
| 8 | `0238bd68` | 2026-11-29 | — auto mm — |
| 9 | `0c7472d5` | 2026-11-29 | — auto mm — |
| 10 | `3e2722f0` | 2026-11-29 | [RN][N] New source in shelf: Clock widget :) |
| 11 | `11822dcf` | 2026-11-29 | — auto mm — |
| 12 | `b3f489de` | 2026-11-29 | [RN][N] You can now customise the on-hover actions shown on a file in shelf. |
| 13 | `82988eec` | 2026-11-29 | — auto mm — |
| 14 | `7242217f` | 2026-11-29 | [RN][F] Fixed a bug related to stack right click issue |
| 15 | `cb4fd836` | 2026-11-29 | — auto mm — |
| 16 | `32dbc980` | 2026-11-29 | [RN][N] Now you can toggle a shelf to be your Apps shelf, a companion to the Dock if you need so with your favourite workflow relevant apps. [RN][N] More details is shown in the preview of each widget inside the system info shelf [RN][N] You can now enabled auto-deleting of files in folders that's configured in the shelf e.g., Downloads you can set .dmg to be deleted automatically after 7 days. |
| 17 | `5e3427c2` | 2026-11-29 | — auto mm — |
| 18 | `4e80d713` | 2026-11-29 | [RN][N] You can now keep a file private / locked in the shelf to avoid triggering it during screen sharing etc. - right click and hit the lock file or lock shelf option. |
| 19 | `c81f5a84` | 2026-11-29 | — auto mm — |
| 20 | `ec748194` | 2026-11-28 | [RN][F] The corner radius of the shelf now matches to the Dock in various settings. |
| 21 | `df73bc95` | 2026-11-28 | — auto mm — |
| 22 | `c03ef4c4` | 2026-11-28 | — auto mm — |
| 23 | `dd6af423` | 2026-11-28 | — auto mm — |
| 24 | `400bb1f1` | 2026-11-28 | — auto mm — |
| 25 | `e510cdde` | 2026-11-28 | — auto mm — |
| 26 | `472ce2e0` | 2026-11-28 | [RN][F] Updates to the shelf Liquid Glass material to make it more slick. |
| 27 | `d3d3f10e` | 2026-11-28 | — auto mm — |
| 28 | `f6e371b6` | 2026-11-28 | — auto mm — |
| 29 | `9b794098` | 2026-11-28 | — auto mm — |
| 30 | `70c4a860` | 2026-11-27 | [RN][N] Introducing tinted liquid glass shelves, pick normal/gradient, set your favourite colour! |
| 31 | `ad46c469` | 2026-11-27 | — auto mm — |
| 32 | `a0056d5a` | 2026-11-27 | [RN][F] Fixed a video preview bug that froze the file actions. |
| 33 | `5464f031` | 2026-11-27 | [RN][F] Now Dockside will follow the mouse and show shelf in the respective screen during the drag |
| 34 | `19f73307` | 2026-11-27 | — auto mm — |
| 35 | `2b3638b0` | 2026-11-27 | — auto mm — |
| 36 | `df713f18` | 2026-11-26 | [RN][F] Fixed translations [RN][N] Added "Recents" in the search panel that tracks all files interacted through the shelf for easy access later. Also added date & time filters. |
| 37 | `7d0e8461` | 2026-11-26 | [RN][F] Added data validations where necessary + better error handling |
| 38 | `ad2d7dcb` | 2026-11-26 | — auto mm — |
| 39 | `89095df3` | 2026-11-26 | [RN][F] Many subtle improvements to the Settings [RN][F] Updated search panel performance, should be much easier and lighter to use. [RN][F] Updated icons for cloud files |
| 40 | `4c8d9389` | 2026-11-25 | — auto mm — |
| 41 | `f1fd25cd` | 2026-11-25 | [RN][F] On hover the cloud files won't auto download without an intended pause. |
| 42 | `067b2a99` | 2026-11-25 | — auto mm — |
| 43 | `3a37526e` | 2026-11-25 | — auto mm — |
| 44 | `41c13110` | 2026-11-25 | [RN][N] Dockside will now bring your recently touched files to the shelf promptly even if the macOS Recents has glitched or stopped working. [RN][F] Shelf now expands wider in expand mode to reveal more files in one go. [RN][F] Liquid glass when enabled, when expanded, the blur levels will be adjusted automatically to improve the legibility. |
| 45 | `444f7f1c` | 2026-11-25 | — auto mm — |
| 46 | `ef573d9f` | 2026-11-24 | [RN][F] Worked on refining the Dock hide/reveal timing. Any issues please report. |
| 47 | `19258f5f` | 2026-11-23 | [RN][F] Further refinements to the sync timing of Dock and Dockside shelf auto-hide behaviour. |
| 48 | `1bc7ca38` | 2026-11-22 | — auto mm — |
| 49 | `c1ca8550` | 2026-11-22 | [RN][F] Fixes a bug that may cause jittered shelf adjustment post launching a file or app from shelf. |
| 50 | `d397c7ca` | 2026-11-22 | [RN][F] Better previews in the search panel now, you can scroll through pages for docs. |
| 51 | `6ae2c9c0` | 2026-11-20 | [RN][N] New info bars to show hotkeys through the action [RN][F] On my mac search is restored on launching it again |
| 52 | `d4aa83db` | 2026-11-20 | — auto mm — |
| 53 | `3c401ca4` | 2026-11-19 | [RN][N] Now you can cycle through the drop areas configured in the files shelf. |
| 54 | `d4c65248` | 2026-11-19 | [RN][F] Bulk actions don't result in alerts for each file anymore. [RN][F] Updated info banner for text file drops. [RN][F] Fixed stream of tips on fresh install of the app, can be overwhelming for a new user. [RN][N] You can now use hotkey to toggle plain text drag outs - drag as a file or as a text using hotkey during the drag out |
| 55 | `51da9cb0` | 2026-11-18 | [RN][F] Updated actions in the new search panel and folder preview related improvements. |
| 56 | `e51c4970` | 2026-11-17 | [RN][F] Search panel refinements and bug fixes [RN][N] Added "Favourite Folders" tab to the search panel [RN][N] The folder previewer in the search panel is navigable, double click to go inside the folder right there in the previewer. |
| 57 | `e835ca19` | 2026-11-17 | [RN][N] The system cards is now better and added GPU stats. |
| 58 | `f912fe9a` | 2026-11-17 | [RN][F] License activation hotfix |
| 59 | `aed93fe1` | 2026-11-17 | — auto mm — |
| 60 | `97f473bc` | 2026-11-16 | — auto mm — |
| 61 | `a87edc0d` | 2026-11-15 | — auto mm — |
| 62 | `f9a25ead` | 2026-11-15 | — auto mm — |
| 63 | `3652570e` | 2026-11-15 | [RN][N] The all new search panel in the shelf is integrated with the best app out there from Lowtechguys called "Cling", if you already have it, Dockside automatically will integrate with it for system-wide search! You can download this app for free and it's free to use for Home and Applications. |
| 64 | `83949fea` | 2026-11-15 | — auto mm — before Cling integration |
| 65 | `849c0221` | 2026-11-14 | — auto mm — |
| 66 | `0aea174f` | 2026-11-14 | [RN][F] Core optimisations to improve performance, the app must feel more quick and responsive now. |
| 67 | `b9c73b76` | 2026-11-13 | [RN][F] Refinements to popovers + more options + escape key works as expected for few actions [RN][F] Helper popovers to reset search and many other useful actions on the shelf |
| 68 | `7e7302b0` | 2026-11-13 | [RN][F] Fixed a bug where the file count pill in vertical mode was not showing up [RN][F] Updated the file count pill size to be proportional to the icon on the shelf especially when it's very tight around the Dock. |
| 69 | `01884391` | 2026-11-13 | [RN][F] Fixed a bug that triggering Files area to be shown in the shelf when multiple drop areas are configured, triggered when dragging a file out of the files shelf. [RN][N] The file previews in the expanded mode now appears when hovering over the card vs. the icon itself. |
| 70 | `0d60a0c3` | 2026-11-13 | — auto mm — |
| 71 | `7b1eb931` | 2026-11-13 | — auto mm — |
| 72 | `6be37d92` | 2026-11-12 | [RN][F] Fixed theme setting for expanded shelf in transparent mode. |
| 73 | `87398f6a` | 2026-11-12 | [RN][F] Instant right click context menus + improvements to the settings panel navigation and reduced sluggishness. |
| 74 | `586637fb` | 2026-11-12 | — auto mm — |
| 75 | `6881e4a7` | 2026-11-12 | — auto mm — |
| 76 | `bb3ddff7` | 2026-11-12 | [RN][F] Improved extract text from image panel. |
| 77 | `5ab66b19` | 2026-11-11 | [RN][F] Optimised message banners [RN][N] New utilities for images and text files in shelf |
| 78 | `fb74c5de` | 2026-11-11 | — auto mm — |
| 79 | `5c3a026e` | 2026-11-11 | [RN][F] Minor updates to the bulk selection popovers |
| 80 | `77418ea9` | 2026-11-10 | [RN][N] Added easy to access undo button for destructive actions in the shelf. [RN][F] General improvements and bug fixes |
| 81 | `1aa3f908` | 2026-11-09 | [RN][N] Search in files shelf is now better and useful than just shelf search, you can view your recently dropped files, categorised and searchable. |
| 82 | `407deaec` | 2026-11-09 | [RN][N] Better music controls (dedicated panel now) for select apps (Spotify and Apple Music) for now. [RN][F] Calendar widget was still asking for permission, fixed the bug. |
| 83 | `7f159012` | 2026-11-09 | — auto mm — |
| 84 | `7d694364` | 2026-11-08 | [RN][F] Fixed shortcuts bug [RN][F] Plain text drags are now accepted by drop zones when "Any file" is selected, many apps out there may not accept this as a valid input, it's experimental at this stage due to the app limitations. |
| 85 | `387b9a09` | 2026-10-17 | Merge branch 'experimental/memory-leaks-2' |
| 86 | `3f6ab3e1` | 2026-10-17 | — auto mm — |
| 87 | `f45428f9` | 2026-10-17 | [RN][F] Further refinements to the core to improve the resource usage. |
| 88 | `0adf3bf8` | 2026-10-15 | Merge branch 'experimental/memory-leaks' |
| 89 | `520a8411` | 2026-10-15 | — auto mm — |
| 90 | `0e9c4ead` | 2026-10-11 | [RN][F] Reduced memory usage. |
| 91 | `43c6959a` | 2026-10-11 | — auto mm — |
| 92 | `bcbc6603` | 2026-10-09 | [RN][F] Minor bug fixes and performance improvements. |
| 93 | `f6c8b33f` | 2026-09-29 | [RN][F] General improvements and bug fixes. |
| 94 | `a2ec4bfa` | 2026-09-27 | [RN][F] Improvements to the settings page + minor bug fixes. [RN][N] You can now control the liquid glass blur levels for the Dock variants. |
| 95 | `d431af79` | 2026-09-21 | — auto mm — |
| 96 | `5bbc4d46` | 2026-09-21 | Merge branch 'experiments/dock-autohide-refinements' |
| 97 | `63dbadd7` | 2026-09-21 | [RN][F] General improvements and bug fixes |
| 98 | `6212a020` | 2026-09-21 | [RN][N] Import/Export Dockside settings |
| 99 | `1d549736` | 2026-09-20 | — auto mm — |
| 100 | `710e92ce` | 2026-09-19 | [RN][F] Updates and refinements to settings page. |
