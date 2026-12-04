# Changelog

All notable changes to Codex will be documented in this file.

**API compatibility.** API features ship in minor releases and are never backported into a patch
release. A patch release may fix an API bug; it may not add an operation, a parameter, a response
field, or a new behaviour on an existing route. A client may therefore treat the release a feature
first appears under in the 🔌 API sections below as a floor it can rely on.

## [2.10.0] - 2026-12-04

### 🚀 Features

- *(web)* Derive panel surfaces from an accent and a tint
- *(web)* Add shared section panel components
- *(web)* Float the sidebar and header as inset panels
- *(web)* Show home and library feeds as panels in a set layout
- *(web)* Put the library toolbar and the series and book lists in panels
- *(web)* Collapse the desktop sidebar to an icon rail
- *(web)* Lay out the series page as a hero and panels
- *(web)* Give each row of the series books table an actions menu
- *(web)* Lay out the book page as a hero and panels
- *(web)* Add a stored, self-repairing layout for the Home sections
- *(web)* Render Home from the user's saved section layout
- *(web)* Let users arrange the sections on Home
- *(web)* Define colour palettes and the maths that keeps them readable
- *(web)* Theme the app from the user's chosen palette
- *(web)* Add an Appearance settings page with palettes
- *(web)* Let the sidebar's library list be folded away
- *(web)* Give updated series and recently read their own rows

### 🐛 Bug Fixes

- *(web)* Size pages from the header's bottom edge, not its height
- *(web)* Align page content with the top bar
- *(web)* Finish aligning pages and inset table cards
- *(web)* Keep the app usable when a page fails to render
- *(web)* Pick a readable label for buttons filled with the accent
- *(web)* Draw the unread count on covers in a dark numeral
- *(web)* Darken status-coloured text in the light scheme

### 🚜 Refactor

- *(web)* Let brand uses of blue follow the palette
- *(web)* Drop card tokens nothing reads
- *(web)* Fold the library list from the Libraries icon
- *(web)* Show the Settings fold chevron the way Libraries does
- *(web)* Make the border a default on cards
- *(web)* Keep a folded sidebar row's own icon at rest
- *(web)* Colour genre chips with the palette's accent

### 📚 Documentation

- Describe the Appearance settings and the Home layout editor

### 🎨 Styling

- *(web)* Stretch detail panels in a row to one height
- *(web)* Let standalone panels take the panel radius
- *(web)* Restyle the filter panel as sections of the new design

### 🧪 Testing

- *(api)* Round-trip the appearance and Home layout preferences
- *(web)* Mock the access group and library job endpoints

## [2.9.3] - 2026-11-29

### 🐛 Bug Fixes

- *(reader)* Stop double-page mode getting stuck on a wide cover page

## [2.9.2] - 2026-11-22

### 🐛 Bug Fixes

- *(ci)* Build aarch64-apple-darwin on macos-15 runners

## [2.9.1] - 2026-11-22

### 🐛 Bug Fixes

- *(stats)* Spread reading time across periods and cap overlaps
- *(sessions)* Absorb position writes that land just after a measured session

## [2.9.0] - 2026-10-28

### 🔌 API (breaking)

- *(api)* [**breaking**] Require write permissions for ratings and want-to-read

## [2.8.1] - 2026-10-26

### 🐛 Bug Fixes

- *(ci)* Keep plugin lockfiles when publishing to npm
- *(web)* Let the app header's translucent background apply

### 🚜 Refactor

- *(web)* Apply Biome 2.6 optional-chain and min/max suggestions

### ⚙️ Miscellaneous Tasks

- Pin Biome 2.6.3 and give list rows stable keys

## [2.8.0] - 2026-10-26

### 🔌 API (breaking)

- *(api)* [**breaking**] Make server metrics admin-only

### 🔌 API

- *(api)* Reject an OIDC login whose access group sync fails
- *(api)* Stop by-id endpoints serving content a reader cannot see
- *(api)* Hide libraries a reader cannot see
- *(api)* Filter the Komga series and book lists
- *(api)* Keep hidden content out of lists, search and statistics
- *(api)* Stop event streams and KOReader sync reaching hidden content
- *(api)* Let maintainers read server metrics again

### 🚀 Features

- Let one access group be the default that new users join
- Let access groups allow or deny libraries, genres and tags
- Show admins what a user can see, and why

### 🐛 Bug Fixes

- *(db)* Keep a group membership's source when it is added again

### 📚 Documentation

- Format the web code with biome, the only formatter it has

### ⚡ Performance

- *(metrics)* Stop scanning pages for the inventory gauges
- *(metrics)* Estimate the page count in the inventory endpoint
- Reuse a user's content filter for 30 seconds

### 🧪 Testing

- Drop unused fields from the content visibility fixture
- *(api)* Fail when a handler takes a content id without a visibility check

## [2.7.0] - 2026-10-18

### 🚀 Features

- Show admins Codex release and app news inside Codex
- *(web)* Show admins what's new since their version from the sidebar

### 📚 Documentation

- Link Codex Reader on the App Store

### 🧪 Testing

- *(web)* Serve several Codex releases from the news mock
- *(cli)* Pin the reused-connection wait test to a one-connection pool

### ⚙️ Miscellaneous Tasks

- Measure coverage in the test partitions instead of a second full run
- Run the crate unit tests before building a release

## [2.6.3] - 2026-10-02

### 🐛 Bug Fixes

- *(build)* Keep agent worktrees out of the Docker build context
- *(db)* Stop a session that moved nothing from rewriting reading progress
- *(db)* Report a concurrently replayed reading session as a duplicate

### 📚 Documentation

- Drop the private spec repo layout from CLAUDE.md

### ⚙️ Miscellaneous Tasks

- Report Rust and web test coverage on pull requests

## [2.6.2] - 2026-09-28

### 🔌 API

- *(api)* State scoped imports as coverage, and carry want-to-read across

## [2.6.1] - 2026-09-28

### 🔌 API

- *(api)* Let an import actually use external ids, and scope it to a library

## [2.6.0] - 2026-09-28

### 🔌 API

- *(api)* Count reading of deleted books, and let a reader purge it
- *(api)* Export and import one user's reading state across a library split
- *(api)* Export soft-deleted books, and respect rating timestamps on import
- *(api)* Harden reading-progress import against colliding and crafted input
- *(api)* CamelCase the reading-progress transfer wire format

### 🚀 Features

- *(web)* Show reading of deleted books, and a confirmed way to delete it
- *(web)* Add a Reading Progress settings page for export and import

### 🐛 Bug Fixes

- *(db)* Keep reading history when its book is hard-deleted
- Make removed-book history reachable and its purge honest
- *(build)* Use the system linker on macOS

### 📚 Documentation

- Document carrying reading progress across a library split
- Add CLAUDE.md contributor guide for AI-assisted development

### ⚙️ Miscellaneous Tasks

- Add shared Claude Code permission allowlist

## [2.5.0] - 2026-09-12

### 🚀 Features

- *(web)* Validate a hand-written filter condition against the field catalog
- *(web)* Add a JSON view of the filter rule, with copy and paste
- *(web)* Show the rule JSON panel under the filter builder

## [2.4.16] - 2026-09-09

### 🐛 Bug Fixes

- *(reader)* Stop a parked tab from clobbering progress read elsewhere

## [2.4.15] - 2026-09-05

### 🔌 API

- *(api)* Honor the sort parameter on unsearched book lists

## [2.4.14] - 2026-09-04

## [2.4.13] - 2026-09-04

### 🔌 API

- *(api)* Gate progress endpoints on the progress permissions
- *(api)* Require series:read on want-to-read, recommendations, and series exports
- *(api)* Unify the permission wire format and expose plugins-manage in the picker
- *(api)* Accept API keys as Bearer tokens

### 🐛 Bug Fixes

- *(ci)* Skip npm publishes for versions already on the registry
- *(docker)* Install the dev frontend from the lockfile too

### 📚 Documentation

- Correct permission names and document the progress permission model

## [2.4.12] - 2026-09-03

### 🐛 Bug Fixes

- *(ci)* Move the plugin publish jobs to npm 12

## [2.4.11] - 2026-09-03

### 🐛 Bug Fixes

- *(docker)* Use the lockfile in the cross-build image too

## [2.4.10] - 2026-09-03

### 🐛 Bug Fixes

- *(docker)* Install the frontend from the lockfile, not a live re-resolve

## [2.4.9] - 2026-09-03

### 🐛 Bug Fixes

- *(reader)* Size the webtoon seam overlap to a full device pixel under zoom-out

## [2.4.8] - 2026-09-02

### 🐛 Bug Fixes

- *(reader)* Measure the away gap from the pause, not the last page turn

### 📚 Documentation

- Bracket the beta admonition title so Docusaurus 3 renders it

## [2.4.7] - 2026-09-01

### 🐛 Bug Fixes

- *(web)* Keep 8-bit alpha in the favicon's 16px frame

### 📚 Documentation

- Add Codex Reader (iOS) support page and privacy policy

## [2.4.6] - 2026-08-31

### 🚀 Features

- *(web)* Switch the app icon to the ice+ember branding

## [2.4.5] - 2026-08-31

### 🐛 Bug Fixes

- *(stats)* Bucket reading activity by the viewer's day instead of UTC

## [2.4.4] - 2026-08-29

### 🐛 Bug Fixes

- *(reader)* Overlap webtoon pages 1px to stop sub-pixel seams at zero gap

## [2.4.3] - 2026-08-29

### 🚀 Features

- *(web)* Let a reader drop a series reading direction back to the inherited one

## [2.4.2] - 2026-08-29

### 🐛 Bug Fixes

- *(scanner)* Stop losing the renumber pass a book was waiting on

## [2.4.1] - 2026-08-28

### 🐛 Bug Fixes

- *(db)* Give the sorts with guaranteed ties a defined order
- *(db)* Finish giving every ordered list a defined total order
- *(db)* Order on-deck and the error list past their ties

### 🧪 Testing

- *(db)* Add fixtures that make tied sort keys reproducible

## [2.4.0] - 2026-08-27

### 🔌 API (breaking)

- *(api)* [**breaking**] Sync only reading direction per series, not every reader setting

### 🔌 API

- *(api)* Give reading direction one vocabulary and validate every write
- *(api)* Let any reader fix a series' reader settings for themselves
- *(api)* Resolve reading direction per caller, not per series

### 🚀 Features

- *(db)* Store per-user reader settings for a series
- *(web)* Carry per-series reading directions over to the account

### 🐛 Bug Fixes

- *(web)* Stop the reader rewriting a series for everyone who reads it

## [2.3.0] - 2026-08-26

### 🔌 API (breaking)

- *(api)* [**breaking**] Report live scan progress, and purge in seconds not days

### 🔌 API

- *(api)* Stop book search multiplying its page offset by the page size
- *(api)* Lock every series metadata field the write endpoints touch
- *(api)* Report the scan counts the worker already recorded
- *(api)* Honor the sort parameter on non-fuzzy book search
- *(api)* Return the second page of the recently-added and in-progress feeds
- *(api)* Keep recommendation dismissals across regeneration
- *(api)* Describe the metadata auto-lock behaviour in the schema

### 🐛 Bug Fixes

- *(tasks)* Make finished-task retention a setting instead of ten seconds

### 🚜 Refactor

- *(db)* Delete two unused book listing methods
- *(db)* Give pagination one convention and a type that enforces it
- *(db)* Take a typed Window in five repositories
- *(db)* Take a typed Window in the series repository
- *(db)* Take a typed Window in the book repository

### 🧪 Testing

- *(api)* Cover the task endpoints that finished-task retention unblocked

## [2.2.4] - 2026-08-24

### 🐛 Bug Fixes

- *(scanner)* Stop per-book analysis racing on positional book numbers

## [2.2.3] - 2026-08-24

### 🔌 API

- *(api)* Serve the archive entry the page row names, not the one at that index

### 🐛 Bug Fixes

- *(parsers)* Stop dropping AVIF pages at the extension gate
- *(reader)* Stop webtoon pages deadlocking on their own lazy load

### 📚 Documentation

- Document AVIF page support and what the server cannot do with it

### ⚙️ Miscellaneous Tasks

- Lint the crate without default features, which nothing else builds
- Apply the no-default-features lint to main and tag builds too

## [2.2.2] - 2026-08-23

### 🐛 Bug Fixes

- *(changelog)* Remove the duplicate header left by the 2.2.1 release
- *(web)* Make the auth pages follow the color scheme instead of forcing dark
- *(web)* Stop borrowing the book count as a volume or chapter numerator

## [2.2.1] - 2026-08-23

### 🔌 API

- *(api)* Document the preference keys that exist and stop mocking ones that don't

### 🚀 Features

- *(contracts)* Make the reading-session rules a shared file instead of test code

### ⚙️ Miscellaneous Tasks

- Wait out npm's registry propagation before installing the published SDK
- *(changelog)* Give API changes their own group and fix the group ordering
- Fail a PR that breaks the API contract, and check the spec is current first
- Report API contract changes on the PR instead of failing the job

## [2.2.0] - 2026-08-22

### 🚀 Features

- *(api)* Make the book file endpoint range-capable and conditional
- *(api)* Describe the full response shapes as their own routes

### 🐛 Bug Fixes

- *(api)* Describe series pages, library book params, and the filter grammar correctly
- *(api)* Declare the media types the binary endpoints actually send
- *(api)* Reference generic type arguments instead of inlining them
- *(web)* Serve the new full routes from the mocks and drop the dead full plumbing

### 💼 Other

- *(docs)* Upgrade Docusaurus and the OpenAPI plugin so the site builds again

### 📚 Documentation

- *(api)* Document the library-jobs routes, which had no annotations at all

### 🧪 Testing

- *(web)* Give interaction tests a budget the runner can actually meet

## [2.1.0] - 2026-08-21

### 🐛 Bug Fixes

- *(auth)* Keep OIDC login state in the database so any replica can complete it
- *(replicas)* Stop plugin OAuth and entity events from being trapped in one process

### 📚 Documentation

- *(config)* Correct the guides and templates that still name 1.x settings
- *(deployment)* Correct the session-handling claims that assumed any pod could serve any request

## [2.0.0] - 2026-08-21

### 🚀 Features

- *(config)* [**breaking**] Layer configuration with figment and nest env vars with __
- *(config)* Accept the environment value shapes the override layer allowed
- *(config)* [**breaking**] Make the ad-hoc environment reads real configuration keys
- *(config)* [**breaking**] Refuse to start when the environment names a setting that is no longer read
- *(config)* [**breaking**] Stop writing a config file at startup, add `codex config init`
- *(db)* [**breaking**] Make PostgreSQL TLS a real setting and stop corrupting URLs on odd passwords

### 🐛 Bug Fixes

- *(config)* Reject a configuration that names a database section it lacks
- *(config)* Ignore local overlays and keep the starter template in config/

### 🚜 Refactor

- *(config)* [**breaking**] Require typed environment values and drop the lenient parsers

### 📚 Documentation

- *(config)* [**breaking**] Rewrite the configuration docs for the new environment scheme

### 🧪 Testing

- *(config)* Check every key in the starter template is a real setting

## [1.44.5] - 2026-08-18

### 🐛 Bug Fixes

- *(reader)* Make webtoon page requests honour the downscale setting
- *(reader)* Stop the webtoon reader mutating the DOM when a scroll settles

## [1.44.4] - 2026-08-18

### 🐛 Bug Fixes

- *(stats)* Disclose sittings that reported no page count

## [1.44.3] - 2026-08-16

### 🚀 Features

- *(stats)* Let the reading dashboard measure pages and books finished
- *(stats)* Add calendar-year and all-time ranges to the reading dashboard

### 🐛 Bug Fixes

- *(stats)* Stop the reading dashboard misnaming and mis-ranking series

## [1.44.2] - 2026-08-16

### 🐛 Bug Fixes

- *(web)* Keep the activity calendar populated on the one-year range

## [1.44.1] - 2026-08-16

### 🐛 Bug Fixes

- *(db)* Make reading statistics work on PostgreSQL

## [1.44.0] - 2026-08-15

### 🚀 Features

- *(db)* Derive reading progress from an append-only session log
- *(api)* Add a batched endpoint for recording reading sessions
- *(web)* Measure reading time and pages read in all three readers
- *(api)* Attribute reading from Komga, OPDS and KOReader clients
- *(api)* Collapse a reading sitting into a single session row
- *(api)* Add reading statistics and a dashboard to view them
- *(api)* Let a native client request an allowlisted OIDC redirect target
- *(api)* Return the OIDC callback to the client that started the flow
- *(config)* Report environment variables that are wrong or change in 2.0
- *(api)* Remove a single entry from a book's read history

### 🐛 Bug Fixes

- *(api)* Make the OpenAPI document usable by strict client generators
- *(config)* Accept --config after the check subcommand

### ⚡ Performance

- *(db)* Fold reading progress from the current pass only
- *(db)* Mark a whole series in one transaction

### ⚙️ Miscellaneous Tasks

- *(license)* Permit linking with UnRAR under AGPL section 7

## [1.43.6] - 2026-08-12

### 🐛 Bug Fixes

- *(db)* Retry the initial connection when running migrations

## [1.43.5] - 2026-08-12

### 🐛 Bug Fixes

- *(db)* Stop starting processes from exhausting the connection limit

## [1.43.4] - 2026-08-11

### 🚀 Features

- *(plugins)* Scaffold the mangabaka recommendations plugin
- *(plugins)* Generate mangabaka recommendations from library seeds
- *(plugins)* Keep franchise spam out of mangabaka recommendations
- *(plugins)* Blend reader-overlap recommendations into mangabaka results
- *(plugins)* Make mangabaka recommendations configurable per user
- *(plugins)* Register the mangabaka recommendations plugin

### 🐛 Bug Fixes

- *(plugins)* Stop sending the mangabaka popularity rank to the host

### ⚙️ Miscellaneous Tasks

- *(plugins)* Run and publish the mangabaka recommendations plugin

## [1.43.3] - 2026-08-07

### 🐛 Bug Fixes

- *(tasks)* Show a real label for every active task

## [1.43.2] - 2026-07-31

### 🐛 Bug Fixes

- *(komga)* Serve collection and read list covers as image bytes

## [1.43.1] - 2026-07-31

### 🚀 Features

- *(web)* Reorder filter builder conditions by dragging

### 🐛 Bug Fixes

- *(komga)* Honour the sort parameter on a collection's series
- *(komga)* Honour the sort parameter on a read list's books
- *(komga)* Stop thumbnail requests from blocking the async runtime
- *(web)* Stop filter drags reverting and fix drops around groups

## [1.43.0] - 2026-07-30

### 🚀 Features

- *(web)* Explain each release action in its tooltip
- *(search)* Add rating filters and multi-library selection
- *(collections)* Resolve rule-backed collection membership at read time
- *(api)* Create and edit rule-backed collections, and refuse to edit them by hand
- *(web)* Build and browse automatic collections
- *(db)* Add an append-only read-completion log
- *(db)* Bank a completion on every finished read-through
- *(api)* Expose read completion history and let users reset it
- *(web)* Show read history on detail pages and let users reset it
- *(web)* Suggest existing tags and genres in the filter builder

### 🐛 Bug Fixes

- *(web)* Repair the frontend build broken by the collection rule types
- *(web)* Align the membership toggle's selected pill
- *(web)* Refresh automatic collections when series metadata changes
- *(api)* Stop shared caches storing the collection thumbnail redirect

### 📚 Documentation

- Document automatic collections and the new filter conditions
- Document reading progress and re-read history

### ⚡ Performance

- *(collections)* Stop resolving a whole rule to render one cover

## [1.42.3] - 2026-07-29

### 🐛 Bug Fixes

- *(plugins)* Migrate mangabaka to the api.mangabaka.org host

## [1.42.2] - 2026-07-22

### 🚀 Features

- *(komga)* Expose the want-to-read queue as a virtual collection and read list

## [1.42.1] - 2026-07-21

### 🐛 Bug Fixes

- *(web)* Make the mobile search sheet scrollable above the iOS keyboard

## [1.42.0] - 2026-07-19

### 🚀 Features

- *(search)* Add summary as a filterable field for series and books
- *(plugins)* Add webLinks manifest capability schema
- *(api)* Add plugins/web-links endpoint resolving webLinks templates
- *(web)* Show plugin web-link buttons on the series detail page
- *(plugins)* Declare webLinks in the tsundoku, mangaupdates, and nyaa manifests
- *(plugins)* Make the nyaa search button's category and filter configurable
- *(web)* Add alternate-link and search dropdown to plugin web-link buttons

### 🐛 Bug Fixes

- *(web)* Wrap collection and read list headers on narrow viewports
- *(plugins)* Point the tsundoku search link at the root page

### 🧪 Testing

- *(web)* Fix flaky DownloadButton menu assertions under parallel load

## [1.41.1] - 2026-07-16

### 🚀 Features

- *(export)* Add collection and read-list membership fields to data exports

### 🐛 Bug Fixes

- *(web)* Show all catalog fields in the export modal field groups

## [1.41.0] - 2026-07-15

### 🚀 Features

- *(web)* Shared media grid with sort selectors and drag-and-drop reorder
- Manual ordering everywhere, collection summaries, persisted queue sort

### 🐛 Bug Fixes

- *(api)* Honor the ordered flag when listing collection and read list members
- *(web)* Refresh want-to-read state on the book page by fixing its query key
- *(web)* Keep the card hover panel off touch devices and out of the menu's way
- *(docker)* Add codex-migrate to the dev image's dependency cache layer
- Stuck covers, case-insensitive sorts, detail-key collision; add sort direction
- Fluid index grids, persisted list sorts, fresh redirect thumbnails
- *(api)* Case-insensitive name sort on the series list endpoint too

## [1.40.8] - 2026-07-12

### 🐛 Bug Fixes

- *(plugins)* Drop unsafe optional chaining flagged by biome in tests

### ⚙️ Miscellaneous Tasks

- Use npm ci for install-to-verify steps in build.yml

## [1.40.7] - 2026-07-12

### 🐛 Bug Fixes

- *(web)* Send camelCase keys for series external links and ratings

## [1.40.6] - 2026-07-06

### 🐛 Bug Fixes

- *(reader)* Persist incognito mode across chapter boundaries

## [1.40.5] - 2026-07-06

### 🐛 Bug Fixes

- *(reader)* Keep book completion sticky in double-page mode

## [1.40.4] - 2026-07-06

### 🐛 Bug Fixes

- *(api)* Bound concurrent image decode to prevent serve OOM

## [1.40.3] - 2026-07-06

### 🚀 Features

- *(events)* Bridge task progress across processes via LISTEN/NOTIFY

## [1.40.2] - 2026-07-05

### 🚀 Features

- *(migrate)* Add --progress and default row-count verification
- *(migrate)* Add --full-verification report for import and copy

### 🐛 Bug Fixes

- *(migrate)* Cap insert batches to the destination bind-parameter limit
- *(migrate)* Disable foreign keys without superuser on PostgreSQL

### 📚 Documentation

- Reorganize navigation and give data export/import its own pages
- *(migrate)* Document progress, verification, and owner-only FK handling

## [1.40.1] - 2026-07-05

### 🐛 Bug Fixes

- *(migrate)* Read SQLite UUIDs stored as text, not just blobs

## [1.40.0] - 2026-07-05

### 🚀 Features

- *(migrate)* Add entity-driven data transfer engine
- *(migrate)* Add portable export archive with artifact bundling
- *(cli)* Add export, import, and copy database commands

### 📚 Documentation

- *(migrate)* Add cross-engine round-trip test and backup/migration guide

## [1.39.15] - 2026-07-05

### 🐛 Bug Fixes

- *(parsers)* Decode mislabeled Windows-1252 ComicInfo.xml

## [1.39.14] - 2026-06-30

### 🐛 Bug Fixes

- *(reader)* Mark the last book of a series read at the end-of-book overlay

## [1.39.13] - 2026-06-29

### 🐛 Bug Fixes

- *(reader)* Enable swipe navigation to and on the chapter overlay

## [1.39.12] - 2026-06-28

### 🚀 Features

- *(reader)* Add opt-in page downscaling for smoother turns

### 🐛 Bug Fixes

- *(reader)* Warn that page downscaling is slow and not a flicker fix

## [1.39.11] - 2026-06-28

### 🐛 Bug Fixes

- *(reader)* Decode preloaded pages to stop swipe-in black flicker
- *(reader)* Only decode neighbor pages to prevent mobile OOM crash
- *(reader)* Drive swipe track transform imperatively to kill commit flash
- *(reader)* Drop swipe filmstrip's compositing layer to cut WebKit flicker

## [1.39.10] - 2026-06-28

### 🐛 Bug Fixes

- *(reader)* Fix swipe page-turn flash and missing snap-back

## [1.39.9] - 2026-06-27

### 🚀 Features

- *(reader)* Swipe down to exit the comic reader

### 🐛 Bug Fixes

- *(reader)* Prevent swipe page-turn from flashing the previous page

### ⚙️ Miscellaneous Tasks

- Ignore .codex and .env files

## [1.39.8] - 2026-06-27

### 🚀 Features

- *(reader)* Add swipe-paging gesture helpers and setting
- *(reader)* Add finger-drag swipe pager and drag input
- *(reader)* Enable swipe paging in the comic reader
- *(reader)* Add swipe-to-turn-pages setting toggle
- *(reader)* Add pinch-to-zoom and pan for comic pages
- *(reader)* Add double-tap zoom for comic pages

### 🐛 Bug Fixes

- *(reader)* Capture the pointer during a swipe drag for smoother tracking
- *(reader)* Disable native viewport zoom while reading

### 📚 Documentation

- *(reader)* Document pinch and double-tap page zoom

## [1.39.7] - 2026-06-26

### 🚀 Features

- *(reader)* Make auto-advance countdown configurable and fix webtoon loop

### 🐛 Bug Fixes

- *(web)* Lock page scroll while the mobile nav menu is open
- *(reader)* Keep webtoon scroll restore from drifting backward on reload

## [1.39.6] - 2026-06-26

### 🚀 Features

- *(web)* Enrich adjacent-book data for chapter-transition panels
- *(web)* Add chapter-transition panel and auto-advance countdown
- *(web)* Show chapter-transition panels in the webtoon reader
- *(web)* Add chapter-transition overlay to paginated comic reader
- *(web)* Bring chapter-transition panels to the PDF reader

### 🐛 Bug Fixes

- *(reader)* Prevent webtoon scroll jump by reserving exact page heights
- *(reader)* Reserve exact PDF page heights to prevent scroll jumps
- *(web)* Rework mobile series/book detail header layout

### 🚜 Refactor

- *(web)* Drop two-press boundary toast from comic and PDF readers

### 📚 Documentation

- Document the end-of-book transition panel and auto-advance countdown

## [1.39.5] - 2026-06-25

### 🐛 Bug Fixes

- *(ci)* Use npm ci for web job and harden cron /n parsing
- *(ci)* Use npm ci across web and plugin jobs, harden cron /n parsing

## [1.39.4] - 2026-06-25

### 🐛 Bug Fixes

- *(tasks)* Renew task lock via heartbeat to prevent duplicate scan execution

## [1.39.3] - 2026-06-18

### 🚀 Features

- *(web)* Add detail hover cards to series and book cards

## [1.39.2] - 2026-06-17

### 🐛 Bug Fixes

- *(web)* Refresh want-to-read cards and reading feeds without reload

## [1.39.1] - 2026-06-17

### 🚀 Features

- *(web)* Add multi-select and bulk actions to advanced search
- *(web)* Add Want to Read toggle to card menu
- *(want-to-read)* Add bulk add endpoint and toolbar action
- *(filter)* Add collection and read-list membership filters
- *(web)* Wire collection and read-list membership filters
- *(web)* Add collection and read-list filter panel controls
- *(web)* Show collection and read-list filters as active chips
- *(web)* Make the search bulk bar sticky between filters and tabs

### 🧪 Testing

- *(web)* Cover shift-click range selection in advanced search

## [1.39.0] - 2026-06-16

### 🚀 Features

- *(db)* Add collections, read lists, and want-to-read schema
- *(permissions,db)* Add collection/read-list permissions and repositories
- *(api)* Add want-to-read queue endpoints
- *(web)* Add Want to Read page and toggle
- *(api)* Add collections endpoints
- *(web)* Add collections pages and management
- *(api)* Add read list endpoints
- *(web)* Add read list pages and management
- *(komga)* Serve real collections and read lists
- *(opds)* Add collection and read-list feeds
- *(web)* Add collection/read-list membership to card and bulk menus

### 📚 Documentation

- Document collections, read lists, and want to read

### 🧪 Testing

- *(auth)* Update admin permission count after new permissions

## [1.38.4] - 2026-06-15

### 🚀 Features

- *(web)* Add paginated ReadingFeedSection for keep-reading and on-deck
- *(web)* Add Keep Reading and On Deck tabs with See all links

### 🐛 Bug Fixes

- *(web)* Show hasUserRating and bookType in active filter chips

## [1.38.3] - 2026-06-15

### 🐛 Bug Fixes

- *(scanner)* Share existing_books_map via Arc to stop scan OOM
- *(parsers,services)* Bound image memory to prevent decode OOM

## [1.38.2] - 2026-06-12

### 🚀 Features

- *(auth)* Add IdP bearer token validator and per-provider accepted audiences
- *(auth)* Accept IdP bearer tokens on the API and resolve linked users

### 📚 Documentation

- *(auth)* Document IdP bearer tokens and accepted_audiences config

## [1.38.1] - 2026-06-10

### 🐛 Bug Fixes

- *(reader)* Anchor webtoon scroll position when images load above the viewport

## [1.38.0] - 2026-06-10

### 🚀 Features

- *(plugins)* Add host-configurable plugin log level
- *(plugins)* Add debug logging across network-backed plugins
- *(plugins)* Per-plugin log level override, default to server level

### 🐛 Bug Fixes

- *(reader)* Restore mobile toolbar toggle and scroll position in continuous modes

## [1.37.1] - 2026-06-09

### 🐛 Bug Fixes

- *(plugins)* Break reverse-RPC deadlock during plugin initialize

## [1.37.0] - 2026-06-09

### 🚀 Features

- *(plugins)* Scaffold tsundoku release-source plugin
- *(plugins)* Add tsundoku feed fetcher and cursor persistence
- *(plugins)* Add tsundoku external-id matching and candidate mapping
- *(plugins)* Implement tsundoku release poll loop
- *(plugins)* Add system-scoped plugin KV store and use it for the tsundoku cursor
- *(plugins)* Match tsundoku series by weighted external-id voting
- *(plugins)* Fetch tsundoku via filtered POST, drop the cursor

### 🐛 Bug Fixes

- *(plugins)* Make release-source init race-free and fix system-plugin cursor storage
- *(tasks)* Replay recorded events for failed tasks

### 🧪 Testing

- *(tasks)* Pass result_data arg to mark_failed in task queue tests

## [1.36.1] - 2026-06-08

### 🚜 Refactor

- *(plugins)* Drop per-user custom-metadata opt-out, gate on admin policy alone

### 📚 Documentation

- *(plugins)* Fix v1.36 plugin docs and add echo plugins to screenshots
- *(plugins)* Refine echo plugin screenshot flow and add captures

## [1.36.0] - 2026-06-08

### 🚀 Features

- *(plugins)* Add data layer for scheduled user-plugin sync
- *(plugins)* Fan out scheduled user syncs on a plugin's cron
- *(plugins)* API for admin sync cron and per-user auto/manual sync
- *(plugins)* UI for admin sync cron and per-user auto/manual sync
- *(plugins)* Add opt-in series metadata to library and sync entries
- *(plugins)* Gate metadata enrichment behind per-field opt-in toggles
- *(plugins)* Add metadata-enrichment toggles to the connection settings UI
- *(plugins)* Add detailed sync progress fields to the protocol
- *(plugins)* Add wantsDetailedProgress capability flag
- *(plugins)* Compute and attach detailed sync progress on push
- *(plugins)* Consume accurate sync progress and add detailed-progress SDK types
- *(plugins)* Record echo plugin payloads to files for debugging
- *(plugins)* Add sync-echo debug plugin
- *(plugins)* Add recommendations-echo and wire up the echo plugins
- *(plugins)* Support credential-less plugins and send per-user identity
- *(plugins)* Add custom-metadata admin gate and extend tags/genres policy to recommendations
- *(seed)* Accept preprocessing rules and match conditions as native YAML
- *(scheduler)* Make scheduled plugin sync safe across replicas

### 🐛 Bug Fixes

- *(plugins)* Add wantsDetailedProgress to mock plugin capabilities
- *(plugins)* Give worker-spawned plugins a real dataDir
- *(plugins)* Apply live schedule reloads when workers are disabled

### 🚜 Refactor

- *(plugins)* Extract shared per-series engagement builder
- *(plugins)* Make metadata enrichment admin-gated and relocate the sync cron

### 📚 Documentation

- *(plugins)* Document scheduled automatic sync

### 🧪 Testing

- *(scanner)* Align task priority assertions with reworked scheme
- *(tasks)* Align priority assertions with reworked scheme
- *(models)* Fix stale default_priority assertions in extraction tests

## [1.35.0] - 2026-06-06

### 🚀 Features

- *(plugins)* Send library context with sync and recommendation entries
- *(plugins)* Scope sync push and pull to a plugin's allowed libraries
- *(plugins)* Scope recommendation generation to a plugin's allowed libraries
- *(recommendations)* Merge recommendations across all enabled provider instances
- *(plugins)* Library-scoped seed config and multi-instance admin UX

### 🐛 Bug Fixes

- *(plugins)* Show library filter for sync and recommendation plugins

## [1.34.1] - 2026-06-05

### 🚀 Features

- *(auth)* Issue refresh tokens for OIDC logins
- *(auth)* Store OIDC refresh token to keep SSO sessions alive

### 📚 Documentation

- *(config)* Note refresh tokens cover OIDC logins

## [1.34.0] - 2026-06-05

### 🚀 Features

- *(config)* Make DB fan-out bound and background pool size configurable

### 🐛 Bug Fixes

- *(series)* Eliminate list N+1 and SSE-driven refetch storm

### ⚡ Performance

- *(api)* Bound per-request DB query fan-out to prevent pool exhaustion
- *(db)* Isolate background-task DB pool from the API pool
- *(web)* Relax query refetch defaults to avoid multi-tab refetch storms
- *(on-deck)* Paginate by series instead of loading all unread books
- *(web)* Eliminate residual SSE refetch and task-poll storms
- *(web)* Narrow per-event series/cover invalidations to the detail DTO
- *(web)* Narrow over-broad query invalidations and throttle task-page refresh
- Cut idle background fetching across SSE, task polling, and reference data

### 🧪 Testing

- *(api)* Add connection-pool contention regression test

## [1.33.3] - 2026-06-04

### 🐛 Bug Fixes

- *(pwa)* Serve API docs for bare /docs path under active service worker

## [1.33.2] - 2026-06-03

### 🐛 Bug Fixes

- *(api)* Delete series external links by ID instead of source name

## [1.33.1] - 2026-06-02

### 🚀 Features

- *(exports)* Add created_at and external ratings to LLM presets

## [1.33.0] - 2026-05-31

### 🚀 Features

- *(releases)* Sortable inbox columns and split observed/released dates

### 📚 Documentation

- Document Tsundoku companion discovery service

## [1.32.1] - 2026-05-30

### 🐛 Bug Fixes

- *(web)* Make sidebar scroll when libraries overflow the navbar

## [1.32.0] - 2026-05-30

### 🚀 Features

- *(api)* Add slim series external-index endpoint for discovery tools

### 🐛 Bug Fixes

- *(hooks)* Update openapi-sync paths for crate-split layout

### ⚙️ Miscellaneous Tasks

- *(api)* Sync OpenAPI spec and TS types for series external-index endpoint

## [1.31.2] - 2026-05-27

### 🐛 Bug Fixes

- *(search)* Repair advanced search and filters on mobile

## [1.31.1] - 2026-05-25

### 🚀 Features

- *(filters)* Add per-group search input for long chip lists

## [1.31.0] - 2026-05-25

### 🚀 Features

- *(access-groups)* Add schema, entities, and repository for sharing-tag access groups
- *(access-groups)* Merge group grants into ContentFilter
- *(access-groups)* Add admin API for access group management
- *(access-groups)* Reconcile OIDC group memberships on login
- *(access-groups)* Add frontend admin UI for access group management

### 🐛 Bug Fixes

- *(tests)* Adjust migration 089 rollback test for new migration 090
- *(access-groups)* Enforce sharing-tag visibility on book and series list endpoints

### 📚 Documentation

- *(access-groups)* Add user-facing documentation for access groups

## [1.30.1] - 2026-05-24

### 🐛 Bug Fixes

- *(observability)* Decouple browser RUM proxy endpoint from SDK exporter

## [1.30.0] - 2026-05-24

### 🐛 Bug Fixes

- *(api)* Point rust-embed at workspace-root web/dist

### 🚜 Refactor

- *(layering)* Hoist cross-layer types into models/ to break dep cycles
- *(workspace)* Bootstrap Cargo workspace, extract codex-config + codex-events
- *(workspace)* Extract codex-models, codex-utils, codex-parsers crates
- *(workspace)* Extract codex-db crate
- *(workspace)* Extract codex-services crate
- *(workspace)* Extract codex-search crate
- *(workspace)* Extract codex-scanner crate
- *(workspace)* Extract codex-tasks crate
- *(workspace)* Extract codex-scheduler crate
- *(workspace)* Extract codex-api crate, slim root to binary glue
- *(workspace)* Extract codex-cli-common, scope ParserError to codex-parsers

### 📚 Documentation

- *(workspace)* Add workspace architecture section and ADR 0001

### ⚙️ Miscellaneous Tasks

- *(workspace)* Unify crate versions and fix Docker builds

## [1.29.0] - 2026-05-23

### 🚀 Features

- *(observability)* Add opt-in OTLP traces and metrics scaffolding
- *(observability)* Instrument plugin RPCs, repositories, scanner, and task worker with OTel spans
- *(observability)* Emit OTel counters, histograms, and gauges alongside in-app metrics
- *(observability)* Add browser RUM SDK and same-origin OTLP forwarding proxy

### 🐛 Bug Fixes

- *(observability)* Make init_tracing idempotent so repeat calls no-op

### 📚 Documentation

- *(observability)* Add operator quickstart with dev-profile Jaeger sidecar

### ⚙️ Miscellaneous Tasks

- *(dev)* Extend codex-dev healthcheck grace, add Jaeger log target, pin Jaeger tag

## [1.28.3] - 2026-05-23

### 🐛 Bug Fixes

- *(build)* Unwire sccache from repo config to keep CI/Docker green

### 💼 Other

- Enable sccache wrapper and document fast-build tooling

### 🚜 Refactor

- *(tests)* Consolidate integration tests into a single binary
- *(commands)* Inline migrate/wait/init_database tests next to their code

## [1.28.2] - 2026-05-22

### 🐛 Bug Fixes

- *(auth)* Keep session through transient refresh-token failures

## [1.28.1] - 2026-05-22

### 🐛 Bug Fixes

- *(presets)* Show global presets, allow saving from draft, and offer replace on duplicate

### 📚 Documentation

- Cover advanced search, mobile/PWA, and refresh tokens with new screenshots

## [1.28.0] - 2026-05-21

### 🚀 Features

- *(search)* Add unified filter-preset storage for saved filters and advanced search
- *(search)* Add path, format, year, page count, date, and author filter variants
- *(search)* Compose fuzzy index with /list endpoints and add relevance sort
- *(search)* Add advanced /search page with nested filter builder and presets
- *(search)* Wire filter presets into series/books list pages
- *(search)* Make advanced search filters cross-tab aware and tighter on bad input
- *(search)* Add header shortcut to advanced search and gate empty queries

### 🐛 Bug Fixes

- *(search)* Unbreak frontend build by tightening filter and grid types
- *(search)* Submit-driven advanced search and case-insensitive text filters

### 🚜 Refactor

- *(search)* Align filter DTO names with their underlying columns

### 📚 Documentation

- *(filtering)* Document advanced search, presets, and new filter variants

## [1.27.1] - 2026-05-21

### 🚀 Features

- *(duplicates)* Trust-list external-ID sources, hydrate members in list endpoint

### 🐛 Bug Fixes

- *(web)* Align series duplicate mocks with hydrated members schema
- *(web)* Stabilize EPUB pointer test against extra ReactReader renders

## [1.27.0] - 2026-05-20

### 🚀 Features

- *(duplicates)* Detect series duplicates by external ID or normalized title
- *(duplicates)* Add Series tab to duplicate detection UI

### 🐛 Bug Fixes

- *(duplicates)* Show book title on duplicate cards and prevent overflow

### 📚 Documentation

- *(duplicates)* Document series duplicate detection

## [1.26.1] - 2026-05-20

### ⚡ Performance

- *(search)* Batch DTO hydration in fuzzy search path

## [1.26.0] - 2026-05-20

### 🚀 Features

- *(search)* Add in-memory fuzzy index over series and books
- *(search)* Keep fuzzy index live via event-driven incremental updates
- *(search)* Route global search through the fuzzy index behind a runtime flag

## [1.25.0] - 2026-05-19

### 🚀 Features

- *(auth)* Persist refresh tokens with rotation and theft detection
- *(auth)* Add /auth/refresh and wire refresh tokens into login/logout
- *(auth)* Refresh access tokens transparently on 401 in the web client
- *(auth)* Enable refresh tokens by default and document the flow

## [1.24.1] - 2026-05-19

### 🚀 Features

- *(releases)* Expose Ignore and Reset as per-row actions

## [1.24.0] - 2026-05-19

### 🚀 Features

- *(observability)* Structured tracing for PDF page render path
- *(pdf)* Add in-memory open-document handle cache service
- *(pdf)* Route page renders through in-memory handle cache
- *(admin)* Combine PDF page + handle caches into one admin surface

### 🐛 Bug Fixes

- *(reader)* Align segmented-control pills and clean up PDF mode warning

### 📚 Documentation

- *(pdf)* Document pdf_handle_cache config and env vars

### 🧪 Testing

- *(reader)* Click Native to trigger PDF mode change warning

## [1.23.0] - 2026-05-18

### 🚀 Features

- *(ui)* Add motion provider, easings, useDelayedFlag, and depth tokens
- *(ui)* Shadow-based depth and translucent mobile surfaces
- *(ui)* Motion layer with press, stagger, theme toggle, and reduced-motion guard
- *(ui)* Shape-matched skeletons with 150ms flicker guard
- *(ui)* Layered cover shadows, rounded corners, and hover lift
- *(ui)* IOS-aligned dark palette, warmer light surface, contrast pass
- *(ui)* Tabular numerals, tightened tracking, and shared MetadataLabel
- *(ui)* Info-design pass on sidebar and filter panels

## [1.22.0] - 2026-05-18

### 🚀 Features

- *(mobile)* Foundation pass — xs breakpoint, drawer auto-close, overflow fixes
- *(mobile)* Full-screen search sheet below the xs breakpoint
- *(mobile)* Reader polish with overflow menu and bottom navigation bar
- *(mobile)* Collapse admin tables to mobile-friendly cards below xs
- *(mobile)* Library toolbar stacking and alphabet jump picker below xs
- *(mobile)* Add PWA shell with manifest, service worker, install + update prompts
- *(mobile)* Polish EPUB tap-to-toolbar and PDF default zoom on phones
- *(mobile)* Polish a11y and visual consistency at the xs breakpoint
- *(mobile)* Polish reader hints, EPUB chapter cue, banner persistence
- *(mobile)* Scaffold offline reading with custom service worker and IDB layer
- *(mobile)* Stream EPUB and PDF downloads into the offline cache
- *(mobile)* Add offline-download button to book detail
- *(mobile)* Download comics by page into the offline cache
- *(mobile)* Add offline downloads page with storage quota and persistence
- *(mobile)* Queue reading-progress writes when offline and replay on reconnect
- *(mobile)* Batch series downloads, iOS install nudge, reader prefetch expansion, docs

### 🐛 Bug Fixes

- *(mobile)* Reader real-device regressions (dvh, pointer events, EPUB iframe swipe)
- *(reader)* Unify tap zones so center always reveals the overlay
- *(reader)* Unblock mobile swipe and side-tap navigation in PWA
- *(mobile)* PWA safe-area, reader gestures, and unified Download menu
- *(reader)* Click-only nav, PDF centering, persistent EPUB TOC
- *(reader)* Toolbar regressions on iOS PWA and tighten home padding
- *(reader)* Eliminate flicker and dark midpoint in page transitions
- *(reader)* Unblock EPUB chapter advance and tap cycling in multi-column sections
- *(reader)* Vertically center short PDF pages in paginated mode
- *(mobile)* Guard series aliases query and wrap dotted setting keys

### ⚙️ Miscellaneous Tasks

- *(mobile)* Clean up Vite cruft, guard release facets, mock /releases
- Remove references to local-only implementation plans

## [1.21.5] - 2026-05-16

### 🚀 Features

- *(release-tracking)* Show tracking badge and toggle on series cards

## [1.21.4] - 2026-05-16

### 🚀 Features

- *(release-tracking)* Add async BulkTrackForReleases task type and handler
- *(release-tracking)* Wire bulk track/untrack endpoints to async task
- *(release-tracking)* Switch bulk track/untrack toolbar to queue-then-await pattern
- *(tasks)* Label active analyze_book tasks with the book file name

## [1.21.3] - 2026-05-13

### 🐛 Bug Fixes

- *(release-tracking)* Support shift+click range selection in release tracker

## [1.21.2] - 2026-05-12

### 🚀 Features

- *(plugins)* Configurable RPC request timeout per call and per plugin

## [1.21.1] - 2026-05-11

### 🐛 Bug Fixes

- *(release-tracking)* Auto-ignore releases on disabled axes

## [1.21.0] - 2026-05-09

### 🚀 Features

- *(filter)* Add tri-state isTracked filter for release-tracking series
- *(release-tracking)* Plugin progress reporting + aggregated release toasts

## [1.20.0] - 2026-05-09

### 🚀 Features

- *(release-tracking)* Poll-all + reset-all admin actions, plugin FK cascade

### 🚜 Refactor

- *(release-tracking)* Represent compilation coverage as span lists

### 📚 Documentation

- Restore binary install instructions using cargo-dist installer
- Add project status, scope, and sponsorship section

## [1.19.3] - 2026-05-08

### 🐛 Bug Fixes

- *(dist)* Embed frontend in installer-built binaries

## [1.19.2] - 2026-05-08

### 🐛 Bug Fixes

- *(web)* Hide Releases nav entry when no release-source plugin is enabled

### 📚 Documentation

- Document release tracking, library jobs, exports, and missing plugin pages

## [1.19.1] - 2026-05-08

### 🐛 Bug Fixes

- *(screenshots)* Harden release-tracking and library-jobs scenarios
- *(metadata-echo)* Preserve search title in get() responses

### 📚 Documentation

- *(plugins)* Add READMEs for release-mangaupdates and release-nyaa

## [1.19.0] - 2026-05-07

### 🚀 Features

- *(release-tracking)* Add series_tracking sidecar and series_aliases schema
- *(release-tracking)* Add backfill task, tracking API, and UI surface
- *(release-tracking)* Add release ledger schema, repos, and HTTP API
- *(release-tracking)* Add release_source plugin capability with capability-gated reverse-RPC
- *(release-tracking)* Add poll task, scheduler, and per-host backoff
- *(release-tracking)* Expose upstream-publication gap on series DTO
- *(release-tracking)* Add MangaUpdates RSS plugin and language preference plumbing
- *(release-tracking)* Add ReleaseAnnounced event and Releases UI
- *(release-tracking)* Add Nyaa uploader-feed release-source plugin
- *(release-tracking)* Persist notification preferences and clean up plugin config UI
- *(release-tracking)* Add releases/register_sources reverse-RPC
- *(release-tracking)* Seed tracking on toggle, bulk track menu, last-poll summary
- *(release-nyaa)* Tokenize bundle releases and split alias-form titles
- *(release-tracking)* Add mediaUrl + mediaUrlKind for direct fetch URLs
- *(release-tracking)* Add inbox facets, bulk actions, and per-row delete
- *(release-tracking)* Unify inbox + series releases UI and fix bulk-poll dedup
- *(release-tracking)* Replace dismissed toggle with New/All segmented filter on series panel
- *(release-tracking)* Expose default cron schedule on settings page
- *(release-tracking)* Auto-ignore releases for already-owned volumes/chapters
- *(plugins)* Allow array config fields and broaden type hint

### 🐛 Bug Fixes

- *(release-tracking)* Match api: external IDs, dedup polls, emit polled SSE event
- *(release-mangaupdates)* Decode base36 slugs to numeric IDs before API calls
- *(release-mangaupdates)* Default item language to "en" so items survive the filter
- *(release-tracking)* Poll source list while poll task is in flight
- *(plugins)* Replay reverse-RPC events through task-local broadcaster
- *(web)* Resolve TypeScript build errors in releases UI

### 🚜 Refactor

- *(release-tracking)* Replace per-source poll seconds with cron schedules

### 🧪 Testing

- *(release-tracking)* Cover seed-on-track, bulk track menu, applicability endpoint

### ⚙️ Miscellaneous Tasks

- *(screenshots)* Cover release tracking + bulk metadata, fix PDF worker, build SDK first

## [1.18.1] - 2026-05-06

### 🚀 Features

- *(tasks)* Emit progress events from nine more task handlers
- *(tasks)* Show target titles and live elapsed time in active-tasks badge
- *(ui)* Render progress bar and message for live tasks in active-tasks badge

### 🐛 Bug Fixes

- *(scanner)* Stop overriding book strategy with ComicInfo on volume/chapter

### 🧪 Testing

- *(scanner)* Use MetadataFirst strategy for ComicInfo metadata test

## [1.18.0] - 2026-05-04

### 🚀 Features

- *(metadata)* Add per-library scheduled refresh config storage
- *(metadata)* Add scheduled per-library refresh task type and handler
- *(metadata)* Add field-group resolver and dry-run mode to series metadata apply
- *(metadata)* Add MatchingStrategy and re-match path to scheduled refresh
- *(scheduler)* Wire per-library scheduled metadata refresh
- *(api)* Add metadata-refresh CRUD, run-now, and dry-run endpoints
- *(web)* Add per-library metadata refresh settings UI
- *(metadata)* Add per-provider field-allowlist overrides to scheduled refresh
- *(library-jobs)* Replace single per-library metadata refresh config with N typed jobs

### 💼 Other

- *(library-jobs)* Present recency guard in hours instead of seconds

### 🚜 Refactor

- *(metadata)* Drop unused scaffolding from scheduled refresh

### 📚 Documentation

- *(seed)* Clarify credentials must be a YAML mapping, not a quoted JSON string

## [1.17.0] - 2026-05-03

### 🚀 Features

- *(metadata)* Split total_book_count into separate volume and chapter counts
- *(plugins)* Add total_volume_count and total_chapter_count to plugin protocol
- *(metadata)* Apply total_volume_count and total_chapter_count via MetadataApplier
- *(plugins)* Populate total_volume_count and total_chapter_count from MangaBaka and AniList
- *(plugins)* Surface search-result format discriminator on previews
- *(web)* Split series total book count into volume and chapter counts
- *(metadata)* Add per-book volume and chapter classification
- *(scanner)* Populate book volume and chapter from filename and ComicInfo
- *(series)* Expose local volume/chapter aggregates and switch count display to <max>/<total>
- *(books)* Expose per-book chapter on the API and surface vol/chap classification in the UI
- *(books)* Expose volume/chapter on BookDto and add Kind column to series table

### 🐛 Bug Fixes

- *(migration)* Use sea-query to build backfill UPDATE so it runs on Postgres

### 🚜 Refactor

- *(metadata)* Switch read sites to total_volume_count and stop writing total_book_count
- *(api)* Drop legacy total_book_count from v1 DTOs and handlers
- *(komga)* Rename DTO count field to total_volume_count, preserve totalBookCount wire format
- *(metadata)* Drop legacy total_book_count from schema, protocol, and DTOs

### 📚 Documentation

- Document split volume and chapter counts for series metadata
- *(books)* Document filename-based volume/chapter classification

### ⚙️ Miscellaneous Tasks

- *(mocks)* Populate volume/chapter and series local aggregates

## [1.16.1] - 2026-05-02

### 🚀 Features

- *(export)* Add series_exports data model, migration, and repository
- *(export)* Add ExportStorage service for atomic file writes
- *(export)* Add series export data collector and bulk rating helpers
- *(export)* Add JSON and CSV series export writers
- *(export)* Add ExportSeries task type and background handler
- *(export)* Add REST API endpoints for series export CRUD
- *(export)* Add cleanup task, scheduler cron, and startup reconciliation
- *(export)* Seed DB settings for export retention, caps, and scheduling
- *(export)* Add frontend UI for series data exports
- *(export)* Add book exports, markdown format, progress field, and LLM preset
- *(export)* Show libraries column with field tooltip and include library names in download filename
- *(series)* Add card/table view toggle to series books list

### 🐛 Bug Fixes

- *(series)* Make list sort deterministic and correct under ties
- *(export)* Wire production plumbing, add OpenAPI docs, mocks, and integration tests

### 💼 Other

- Pin Rust toolchain to 1.95.0 and fix collapsible_match lint
- *(docker)* Bump Rust base images to 1.95 to match toolchain pin
- *(docker)* Source musl cross-compilers from muslcc images instead of musl.cc

## [1.16.0] - 2026-03-31

### 🚀 Features

- *(ui)* Add Continue/Read button to series detail page
- *(recommendations)* Add metadata fields, plugin-side filters, and frontend filter UI

## [1.15.1] - 2026-03-17

### 🐛 Bug Fixes

- *(epub)* Fix cross-app progress sync when within-resource progression is zero

## [1.15.0] - 2026-03-17

### 🚀 Features

- *(koreader)* Add KOReader sync API for reading progress synchronization
- *(reader)* Add R2Progression support for cross-device EPUB reading sync
- *(epub)* Add server-side Readium positions for cross-app progression sync
- *(koreader)* Add EPUB progress sync, permission model, and API key editing
- *(epub)* Add char-to-byte progression conversion for accurate cross-device sync

### 🐛 Bug Fixes

- *(epub)* Fix page count, progress sync, and cross-app compatibility
- *(reader)* Prefer API progress over localStorage when newer for cross-device sync
- *(epub)* Stop overwriting client R2Progression locator with server-normalized values
- *(komga)* Match Komga's WebPub Manifest format for Komic EPUB TOC compatibility
- *(komga)* Fix EPUB manifest metadata serialization breaking Komic TOC display

### ⚙️ Miscellaneous Tasks

- Prepare repository for open-source release

## [1.14.3] - 2026-03-01

### 🐛 Bug Fixes

- *(reader)* Prevent webtoon progress stuck at 99% when navigating to next volume

## [1.14.2] - 2026-02-27

### 🚀 Features

- *(reader)* Add separate fit mode for webtoon vs comic reader

## [1.14.1] - 2026-02-26

### 🐛 Bug Fixes

- *(reader)* Make webtoon boundary nav arrow-key-only and hide layout toggle
- *(reader)* Mark book as read when navigating to next volume

## [1.14.0] - 2026-02-23

### 🚀 Features

- *(scheduler)* Add IANA timezone support for cron job scheduling
- *(search)* Add accent-insensitive Unicode search via search_title column

### 🐛 Bug Fixes

- *(komga)* Prevent panic on series list with readStatus condition filter
- *(api)* Catch handler panics and return 500 instead of dropping connections
- *(reader)* Auto-lock reading direction when changed from Reader Settings
- *(reader)* Unify preload pages behavior to respect user setting exactly
- *(reader)* Add keyboard scroll sync and boundary navigation to continuous scroll mode
- *(web)* Add timeout to flaky AddLibraryModal cron schedule tests

## [1.13.0] - 2026-02-21

### 🚀 Features

- *(templates)* Add book context support for custom metadata templates
- *(templates)* Add inline helpers, improved error feedback, and interactive help section
- *(ui)* Add select all and fix selection persistence across navigation
- *(api)* Add series renumber endpoints and UI actions
- *(tasks)* Convert series renumber to async task queue with fan-out pattern
- *(api)* Add bulk metadata editing endpoints with JSON merge patch
- *(ui)* Add bulk metadata editing modal with authors, custom metadata, tags, genres, and locks

### 🐛 Bug Fixes

- *(oauth)* Fix silent 429 failures and expired flow lockout
- *(reader)* Fix RTL progress bar causing page alternation on arrow keys
- *(ui)* Persist page size and sort selection on series detail page
- *(metadata)* Add independent alternate_titles_lock field
- *(scanner)* Sort base chapters before sub-chapters (032 before 032.2)
- *(tasks)* Add missing task types to priority ordering with category-based numbering
- *(ui)* Prevent JSON textarea from auto-reformatting during editing

### 🚜 Refactor

- *(tasks)* Centralize priority into TaskType::default_priority()

### 📚 Documentation

- Add AGPL-3.0-or-later license with dual-licensing notice

## [1.12.0] - 2026-02-16

### 🚀 Features

- *(config)* Add application.base_url as unified external URL setting
- *(plugins)* Add centralized data_dir config and plugin file storage
- *(ui)* Add admin plugin storage management page
- *(seed)* Add --seed-config flag for declarative plugin, library, and user setup

### 🐛 Bug Fixes

- *(metrics)* Use DATETIME() wrapper in SQLite rollup query to produce valid datetime strings
- *(ui)* Skip recommendations fetch when no plugin is enabled
- *(api)* Return null instead of 404 when no reading progress exists for a book

## [1.11.2] - 2026-02-15

### 🐛 Bug Fixes

- *(migration)* Handle SQLite blob UUIDs and PostgreSQL INT8 in consolidate_authors

## [1.11.1] - 2026-02-15

### 🐛 Bug Fixes

- *(migration)* Make consolidate_authors migration idempotent for partial failure recovery

## [1.11.0] - 2026-02-15

### 🚀 Features

- *(books)* Add many-to-many genre/tag support, custom metadata editor, and title_sort_lock
- *(books)* Enrich BookDetail page with full metadata and generic badge chips
- *(plugins)* Add externalIds support to PluginBookMetadata for book cross-references
- *(authors)* Consolidate individual author columns into unified authors_json

### 🐛 Bug Fixes

- *(covers)* Extract shared CoverEditor and fix book cover selection/thumbnail pipeline
- *(books)* Expose title/number lock fields and fix tooltip z-index in metadata modals
- *(pdf)* Use per-page content detection to correctly render mixed-content PDFs

### 📚 Documentation

- *(showcase)* Promote plugins to dedicated section and add missing screenshots
- Replace GitHub links with feature board and remove binary download references

### ⚙️ Miscellaneous Tasks

- *(ui)* Increase sync task polling interval to 3 seconds

## [1.10.9] - 2026-02-13

### 🚀 Features

- *(ui)* Redesign recommendation cards with float-based grid layout
- *(filter)* Add hasUserRating filter and fix rating sort for PostgreSQL
- *(plugins)* Add user-scoped plugin task endpoint for sync status visibility

### 🐛 Bug Fixes

- *(release)* Improve release-prepare with SDK versioning and progress output
- *(recommendations)* Allow dismissing recommendations already available in Codex

## [1.10.8] - 2026-02-13

### 🚀 Features

- *(recommendations)* Move settings to server-side with per-user seed curation

### 🐛 Bug Fixes

- *(ui)* Remove duplicate "Based on" text in recommendation cards
- *(recommendations)* Only exclude read series and enrich instead of filtering local matches

## [1.10.7] - 2026-02-13

### 🚀 Features

- *(api)* Add glob pattern support for rate limit exempt paths
- *(ui)* Display description preview in metadata search results

### 🐛 Bug Fixes

- *(ui)* Correct series download button endpoint URL
- *(api)* Use FlexibleAuthContext for series download to support cookie auth

## [1.10.6] - 2026-02-13

### 🚀 Features

- *(plugins)* Add searchURITemplate to plugin manifests with external search link in metadata modal
- *(ui)* Add dynamic document titles to series, book, reader, and search pages
- *(ui)* Add collapsible overflow for tags and alternate titles on series detail page
- *(api)* Add sort by rating for series (user, community, external)

### 🐛 Bug Fixes

- *(scheduler)* Normalize 5-part cron expressions for tokio-cron-scheduler compatibility
- *(recommendations)* Filter local series, populate exclude_ids, and add polling fallback
- *(api)* Implement book count sorting for series queries

## [1.10.5] - 2026-02-12

### 🚀 Features

- *(screenshots)* Rewrite plugin scenarios for official store and update docs

### 🐛 Bug Fixes

- *(plugins)* Clamp mangabaka search limit to 50, add sort_by config, handle null JSON-RPC result

## [1.10.4] - 2026-02-12

### 🚀 Features

- *(metadata)* Add series metadata reset endpoint with bulk support and UI
- *(plugins)* Add official plugin store with 3D flip card carousel

### 🚜 Refactor

- *(plugins)* Extract General tab in plugin config modal

## [1.10.3] - 2026-02-12

### 🚀 Features

- *(recommendations)* Make GET and dismiss endpoints non-blocking with SSE task tracking
- *(plugins)* Add internal_config with search results limit and external ID lookup in search modal
- *(external-ids)* Add series external ID CRUD endpoints and edit modal for series/books
- *(recommendations)* Add "View in Library" button and link to series detail page
- *(reader)* Improve volume change overlay with boundary-aware navigation
- *(recommendations)* Add rating, popularity, status, volume count, and in-codex enrichment

### 🐛 Bug Fixes

- *(plugins)* Detect RPC-level rate limits in task retry system
- *(recommendations)* Persist plugin response to DB so GET endpoint can read cached data
- *(ui)* Use router location for sidebar active state instead of static route patterns

## [1.10.2] - 2026-02-11

### 🚀 Features

- *(plugins)* Add configurable task timeout via DB settings
- *(plugins)* Add private and hiddenFromStatusLists visibility controls to AniList sync

### 🐛 Bug Fixes

- Renumber series books on delete and restore, clear deleted book numbers
- *(plugins)* Prevent plugin process leaks by aborting reader task on drop
- *(plugins)* Map plugin errors to proper HTTP status codes instead of blanket 500s

## [1.10.1] - 2026-02-11

### 🚀 Features

- *(mangabaka)* Sort search results by title similarity scoring

### 🐛 Bug Fixes

- Stop recording reading progress on v1 page fetch, move to OPDS-only endpoint
- *(ui)* Swap sort by and page size positions in library toolbar
- Use natural sort order for book numbering

## [1.10.0] - 2026-02-11

### 🚀 Features

- *(plugins)* Add user plugin system database schema and core infrastructure
- *(plugins)* Add OAuth authentication flow and user plugin API endpoints
- *(plugins)* Add plugin storage system with bidirectional RPC and SDK support
- *(plugins)* Add user plugin settings UI, management API, and OpenAPI registration
- *(plugins)* Add sync provider protocol, background task, and AniList reference plugin
- *(plugins)* Add recommendation engine protocol, API, UI, and AniList reference plugin
- *(plugins)* Add cross-reference external IDs to metadata protocol
- *(plugins)* Match sync-pulled entries to series via externalIdSource
- *(plugins)* Add bidirectional sync, personal access tokens, and user plugin settings
- *(plugins)* Add configurable push with volumes/chapters and fix credential delivery
- *(plugins)* Add sync error reporting, improve AniList docs, and simplify pull query
- *(plugins)* Add rating and notes sync to AniList plugin
- *(plugins)* Add auto-pause and auto-drop for stale AniList series
- *(plugins)* Add recommendation plugin UI, task handler, and library data builder
- *(plugins)* Split InitializeParams config and enrich sync protocol
- *(plugins)* Replace PushConfig with CodexSyncSettings and separate server/plugin concerns
- *(plugins)* Make reference plugins showcase-quality with tests and hardening
- *(plugins)* Add batch query methods and eliminate N+1 patterns in sync
- *(plugins)* Wire OAuth token refresh into plugin manager
- *(plugins)* Structural cleanup — split large files, wire PluginStorage, add OAuth timeout
- *(plugins)* Add security hardening — OAuth cleanup scheduling, storage quotas, and rate limiting
- *(plugins)* Deduplicate sync and recommendation tasks per user+plugin
- *(plugins)* Add fetch timeouts, rate-limit retry, pagination, and configurable seeds
- *(plugins)* Add searchFallback user config toggle to recommendations-anilist
- *(plugins)* Add search fallback support to sync-anilist plugin

### 🐛 Bug Fixes

- *(mangabaka)* Prioritize exact title matches in auto-match scoring
- *(plugins)* Use consistent "integration" terminology in user-facing strings
- *(docker)* Add missing recommendations-anilist and sync-anilist plugins
- *(plugins)* Only show Metadata Provider badge when capability is non-empty
- *(web)* Improve plugin form placeholders
- *(plugins)* Infer plugin_type from manifest capabilities on manifest sync
- *(plugins)* Fix IntegrationsSettings test and apply formatting
- *(plugins)* Replace string matching with structured OAuth error classification and add circuit breaker

### 🚜 Refactor

- *(plugins)* Consolidate SDK types and deduplicate server boilerplate
- *(plugins)* Remove deprecated syncProvider in favor of userSyncProvider
- *(web)* Replace manual type definitions with generated OpenAPI types
- *(web)* Move plugin permissions to capability-aware configure modal
- *(plugins)* Rename userSyncProvider to userReadSync across codebase
- *(plugins)* Rename recommendationProvider to userRecommendationProvider across codebase
- *(plugins)* Split PluginConfigModal into sub-components and generate OpenAPI recommendation types
- *(plugins)* Remove deprecated SDK exports and replace magic strings with constants
- *(plugins)* Replace blanket dead_code suppressions with targeted annotations
- *(plugins)* Remove ~540 lines of dead code and fix unsafe ApiError type cast

### 📚 Documentation

- *(plugins)* Add security model, privacy, and OAuth troubleshooting documentation
- *(plugins)* Rewrite developer documentation to reflect current plugin system
- *(plugins)* Document encryption key setup and rotation procedure

### ⚡ Performance

- *(plugins)* Use database-level JSON filtering for task deduplication

### 🧪 Testing

- *(plugins)* Add recommendation API data transformation and error path tests
- *(plugins)* Add recommendation scoring, ID resolution, and merge logic tests
- *(plugins)* Add searchFallback toggle and title-based search tests

### ⚙️ Miscellaneous Tasks

- *(plugins)* Auto-discover plugins in Makefile, add new plugins to CI

## [1.9.3] - 2026-02-07

### 🐛 Bug Fixes

- *(api)* Use COALESCE for title sort in v1 series endpoints to handle NULL title_sort values

## [1.9.2] - 2026-02-07

### 🐛 Bug Fixes

- *(komga)* Set page to last page on mark-as-read and sort on-deck by recency
- *(reader)* Correct progress bar click mapping in RTL mode
- *(komga)* Use COALESCE for title sort to handle NULL title_sort values

## [1.9.1] - 2026-02-07

### 🚀 Features

- *(progress)* Auto-detect book completion when current page reaches page count

## [1.9.0] - 2026-02-06

### 🚀 Features

- *(auth)* Add OIDC configuration and data model
- *(auth)* Implement OIDC service core
- *(auth)* Add OIDC API endpoints
- *(auth)* Add OIDC frontend integration
- *(auth)* Improve OIDC config, role sync, and permission-aware frontend
- *(auth)* Add OIDC tests, documentation, and role mapping env overrides

### 🐛 Bug Fixes

- *(duplicates)* Exclude books with empty file_hash from duplicate detection

### ⚙️ Miscellaneous Tasks

- Upgrade to Rust 2024 edition
- Increase test parallelism from 3 to 5 partitions

## [1.8.5] - 2026-02-05

### 🐛 Bug Fixes

- *(komga)* Populate genres, tags, links, authors, and alternate titles in series endpoint
- *(komga)* Populate book metadata fields (authors, tags, summary, dates)

### ⚙️ Miscellaneous Tasks

- Fix gh CLI auth failure in release job

## [1.8.4] - 2026-02-05

### 🐛 Bug Fixes

- *(komga)* Restore oneshot fields removed in book-metadata commit

### 📚 Documentation

- *(plugins)* Add Open Library plugin and update architecture diagram

### 🎨 Styling

- Fix formatting in docs, ASCII diagrams, and markdown tables

## [1.8.3] - 2026-02-05

### 🐛 Bug Fixes

- *(reader)* Improve double-page spread handling and RTL progress bar
- *(reader)* Fix double-page spread initialization and page jump on load

### 📚 Documentation

- *(screenshots)* Update documentation screenshots and add expanded plugin details view

## [1.8.2] - 2026-02-04

### 🚀 Features

- *(plugins)* Enhance plugin details with two-column layout, metadata targets, and search config indicators

## [1.8.1] - 2026-02-04

### ⚙️ Miscellaneous Tasks

- Add metadata-openlibrary plugin to build and CI workflows

## [1.8.0] - 2026-02-04

### 🚀 Features

- *(book-metadata)* Add comprehensive book metadata system with plugin support
- *(parsers)* Add sidecar metadata support for OPF and Mylar series.json

### 🐛 Bug Fixes

- *(migration)* Correct credential_delivery CHECK constraint values for PostgreSQL

## [1.7.1] - 2026-02-03

### 🚀 Features

- *(komga)* Add sort fields, condition filters, and integration tests for Komic compatibility

## [1.7.0] - 2026-02-03

### 🚀 Features

- *(tasks)* Handle rate-limited tasks with rescheduling instead of retries

## [1.6.3] - 2026-02-02

### 🐛 Bug Fixes

- *(komga)* Book and series search with library filter

## [1.6.2] - 2026-02-02

### 🐛 Bug Fixes

- *(komga)* Add missing series read-progress endpoints
- *(web)* Prevent navigation when triggering library menu actions

## [1.6.1] - 2026-02-02

### 🐛 Bug Fixes

- *(plugins)* Use package.json version in manifests instead of hardcoded values

## [1.6.0] - 2026-02-02

### 🚀 Features

- *(web)* Change default books per page to 50 in series detail
- *(plugin)* Add book count to metadata search results
- *(metadata)* Add cover lock to preserve user cover selection during auto-fetch
- *(release)* Add openapi-all step to release-prepare

### 🐛 Bug Fixes

- *(web)* Prevent focus loss when typing in preprocessing rule fields
- *(web)* Add cover lock field to mocks and tests

## [1.5.0] - 2026-02-02

### 🚀 Features

- *(api)* Add GET /api/v1/user endpoint for current user profile
- *(scanner)* Add ZeroPages error type for books with no pages
- *(scripts)* Add komga-sync tool for reading progress migration
- *(plugin)* Add internal retry with exponential backoff for rate-limited requests

### 🐛 Bug Fixes

- *(pdf)* Handle PDFs with indirect Kids array references in page tree
- *(api)* Include ZeroPages in retry error type handlers
- *(web)* Add zero_pages error type to bookErrors utility
- *(web)* Display completion and hasExternalIds filters in active filters bar

### 🎨 Styling

- *(api)* Standardize JSON field names to camelCase across v1 API

## [1.4.0] - 2026-02-02

### 🚀 Features

- Add external source ID filter and improve metadata display
- *(plugins)* Add config schema support and improve plugin logging

### 🐛 Bug Fixes

- *(tasks)* Handle claim race condition gracefully instead of logging error
- *(docker)* Add profiles to postgres service for dev and prod environments
- *(plugins)* Correctly clear search template when set to null
- *(mangabaka)* Strip HTML tags from summaries

### 🚜 Refactor

- *(setup)* Simplify setup wizard to single settings step

## [1.3.0] - 2026-02-01

### 🚀 Features

- *(events)* Add SSE events for plugin configuration changes
- Add preprocessing rules, search templates, auto-match conditions, and external ID tracking

### 🐛 Bug Fixes

- *(docker)* Support custom user directive in docker-compose

### 📚 Documentation

- Add branded social card and hero banner images

## [1.2.0] - 2026-01-31

### 🚀 Features

- *(web)* Upgrade Mantine to v8 and refine card styling
- *(filters)* Add series completion filter

### 🐛 Bug Fixes

- *(metadata)* Update title_sort automatically when title changes via plugin
- *(ci)* Add docker job dependency to release step
- *(plugins)* Improve npx support with npm cache dir and absolute path handling
- *(plugins)* Prevent panic when logging UTF-8 responses with multi-byte chars

## [1.1.0] - 2026-01-31

### 🚀 Features

- Add plugin system for external metadata providers
- Add plugin metrics tracking and scheduled thumbnail generation
- Add bulk operations and info modals for books and series

### ⚙️ Miscellaneous Tasks

- *(screenshots)* Fix gitignore to exclude all generated output files

## [1.0.1] - 2026-01-28

### 🚀 Features

- *(docs)* Add automated screenshot capture system with Playwright

### 🐛 Bug Fixes

- *(web)* Show focus ring only for keyboard navigation
- *(web)* Fix PDF fit modes not working on initial page load

## [1.0.0] - 2026-01-26

**Initial Release** - Codex is a next-generation digital library server for comics, manga, and ebooks.

### Core Features

- **Multi-format support**: CBZ, CBR (with UnRAR), EPUB, and PDF
- **Dual database support**: SQLite for simplicity, PostgreSQL for scale
- **Library management**: Multiple libraries with customizable scanning strategies
- **Series organization**: Automatic series detection with configurable naming strategies

### Reading Experience

- **Built-in readers**: Comic reader with continuous scroll, EPUB reader with typography customization
- **Reading progress**: Track progress across devices with read/unread status
- **Incognito mode**: Read without tracking progress
- **Auto-advance**: Automatically continue to the next book in a series

### API & Integrations

- **REST API**: Full-featured API with OpenAPI documentation
- **OPDS 1.2 & 2.0**: Compatible with e-readers and reading apps
- **Komga-compatible API**: Works with third-party apps like Komic
- **Real-time updates**: Server-Sent Events for live progress and notifications

### User Management

- **Authentication**: JWT tokens, API keys, and cookie-based auth
- **Permissions**: Role-based access with sharing tags
- **Multi-user**: Support for multiple users with individual preferences

### Administration

- **Web UI**: Modern React-based interface with Mantine components
- **Scheduled scanning**: Cron-based automatic library updates
- **Thumbnail generation**: Automatic cover thumbnails with caching
- **Custom branding**: Personalize the application name and appearance
- **Rate limiting**: Configurable request throttling

### Deployment

- **Docker support**: Official images with PUID/PGID support
- **Horizontal scaling**: Stateless architecture with separate worker containers
- **Graceful shutdown**: Clean handling of in-flight requests
