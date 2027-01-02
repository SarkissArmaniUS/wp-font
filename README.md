# WP Front: headless WordPress, React and Three.js

[![CI](https://github.com/SarkissArmaniUS/wp-font/actions/workflows/ci.yml/badge.svg)](https://github.com/SarkissArmaniUS/wp-font/actions/workflows/ci.yml)

A demo watch brand (**Kairos**) built as a headless WordPress site. WordPress keeps the content and a custom plugin. A separate React app shows it, including a 3D watch drawn with Three.js.

**Live demo:** https://wp-font.vercel.app (runs on a saved snapshot of the content, because a local WordPress cannot be reached from the internet). Open the **How it works** page in the demo for a diagram of the whole system.

![First page with a 3D watch](docs/screenshots/showcase.png)

## Contents

- [Features](#features)
- [How it works](#how-it-works)
- [Screenshots](#screenshots)
- [WordPress plugin](#wordpress-plugin)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Testing](#testing)
- [CI](#ci)
- [AI-assisted workflow](#ai-assisted-workflow)
- [Known limitations](#known-limitations)
- [Credits and licenses](#credits-and-licenses)

## Features

**Front end (React)**

- **Journal**: post list with category filter and debounced search, and a page for every post that is loaded by slug, so direct links and reloads work
- **Collection**: watches from a WordPress custom post type, shown as a list with a 3D viewer for the selected watch. The newest watch comes first
- **First page**: a short presentation with a draggable 3D model that works without WordPress
- **How it works**: a page with a diagram, the data flow step by step, and a list of all features
- **3D viewer (Three.js)**: drag to rotate, scroll to zoom, a slow sway, hands that follow real time. It loads a real `.glb` model, or builds a watch from basic shapes when no file is set or the file fails to load. The viewer is a lazy chunk, so the rest of the site does not download Three.js
- **Adaptive quality**: models come in a full and a light version (smaller textures and mesh). On a slow connection the light one loads first and the full one follows, and with the browser's data saver on the visitor decides when to load the full one. Only Chromium exposes the connection type, so other browsers get the full model right away
- **Two data modes with a visible badge**: `live WP API` when WordPress answers, `snapshot` when it does not. The snapshot is bundled JSON in the same shape as the real API, so both modes use the same code
- **Reactions**: visitors react to a post. The block hides itself when the plugin is missing
- **SEO**: title, description, canonical, Open Graph and JSON-LD per page, set by a small hook from the page data
- **Motion (GSAP)**: staggered reveals, a pop on reactions and counters. Everything calms down for visitors who ask for reduced motion
- **Safe by default**: post HTML goes through DOMPurify, and model and color values from WordPress are validated before use
- **Accessible basics**: labelled navigation and diagram, `aria-current` on the active link, status messages for the viewer

**WordPress plugin** (`plugin/wp-post-reactions`)

- Own database table for reactions and a REST route with validation, rate limiting and cached counters
- Custom post type **Watch** with price, colors and model file fields, available at `/wp/v2/watches`
- Gutenberg blocks: **Post Reactions**, **GitHub Repository** (live data from the GitHub API, fetched and cached on the server) and **3D Watch** (a Watch as a Three.js model inside a block on a normal WordPress page)
- A block pattern, **Watch showcase with 3D model**, that builds a whole page from core blocks and the 3D Watch block
- Coding standards enforced with PHPCS (WordPress ruleset) and ESLint for the block code

More detail is in [the plugin readme](plugin/wp-post-reactions/readme.md).

## How it works

```mermaid
flowchart LR
  subgraph WP["WordPress"]
    CONTENT[("Posts, categories,<br/>media library")]
    PLUGIN["Plugin<br/>Watch type, reactions,<br/>Gutenberg blocks"]
  end
  GH["GitHub API"] -->|"cached for an hour"| PLUGIN
  CONTENT --> REST
  PLUGIN --> REST
  REST["REST API<br/>/wp/v2/posts, /watches<br/>/wpfront/v1/reactions<br/>/wpfront/v1/github-repo"]
  REST -->|"JSON"| API["React app<br/>src/api"]
  SNAP[("public/*.json<br/>snapshot")] -.->|"if WordPress is off"| API
  MODELS[("Model files<br/>.glb full and light")] -->|"on demand"| VIEW["Three.js viewer"]
  API --> HOOKS["src/hooks<br/>loading, debounce, cancel"]
  HOOKS --> UI["src/components"]
  UI --> VIEW
  DEV["Code on GitHub"] --> CI["CI<br/>lint, tests, build,<br/>browser tests, PHP standards"]
  CI --> DEPLOY["Vercel<br/>snapshot site"]
```

Reading the diagram:

1. An editor writes posts and watches in WordPress. The plugin adds the Watch type, the reactions table and the blocks.
2. WordPress publishes everything over the REST API. The plugin adds its own routes under `/wpfront/v1`.
3. The React app reads the data in one place, `src/api`. Hooks add loading state, debounce and cancellation, and components receive ready data. A component never calls WordPress itself.
4. If WordPress does not answer, the API layer reads the saved JSON instead. The `live` flag travels up and drives the badge.
5. The 3D viewer loads lazily and fetches the model file only when it is needed.
6. Every change goes through CI before it is merged. Only the snapshot version is deployed publicly.

### Architecture rules

The app is split into layers with one direction of dependencies: **components → hooks → api**.

- **API layer** (`src/api`): the only place that knows WordPress URLs, query parameters and the snapshot fallback
- **Hooks** (`src/hooks`): data loading, debounce, cancellation of stale requests, routing and page metadata
- **Components** (`src/components`): receive data through props and are easy to test in isolation
- **Utils and 3D** (`src/utils`, `src/three`): pure helpers, HTML sanitizing, the watch model and loader

How it can grow: new content types need a function in `src/api`, a hook and a component, and nothing else changes. Pagination and caching belong in the hooks. The small hash router can be replaced without touching components, because only `useHashRoute` knows about it.

## Screenshots

| First page | Collection |
|---|---|
| ![First page](docs/screenshots/showcase.png) | ![Collection with a 3D watch](docs/screenshots/collection.png) |

| Journal | A post |
|---|---|
| ![Journal](docs/screenshots/journal.png) | ![A post](docs/screenshots/post.png) |

**How it works page** (the same diagram as above, inside the app):

![How it works page](docs/screenshots/how-it-works.png)

**CI on a pull request** (lint, tests, build and browser tests must pass before merge):

![Pull request checks](docs/screenshots/ci-checks.png)

## WordPress plugin

The plugin lives in `plugin/wp-post-reactions` and can be used on its own.

| Part | What it does |
|---|---|
| `includes/class-wppr-installer.php` | Creates and upgrades the reactions table with `dbDelta` |
| `includes/class-wppr-repository.php` | All SQL for reactions, with prepared statements |
| `includes/class-wppr-cache.php` | Counters cached in transients and cleared on every change |
| `includes/class-wppr-rest-controller.php` | `wpfront/v1/reactions/{post_id}`: `GET` counters, `POST` add or change, `DELETE` remove. Input validation and rate limiting |
| `includes/class-wppr-github.php` | Server-side call to the GitHub API with a 5 second timeout, an hour of cache and a short cache for failures |
| `includes/class-wppr-watch.php` | The **Watch** post type, its meta fields, the edit screen box, `.glb` upload support |
| `src/reactions`, `src/github-repo` | Gutenberg blocks (`block.json`, React editor component, server-side `render.php`) |
| `src/watch-3d` | The 3D Watch block: server-rendered markup, a front-end script that starts the viewer lazily, and the Three.js scene code |

Watch fields: `wppr_price`, `wppr_case_color`, `wppr_dial_color`, `wppr_strap_color`, and the optional `wppr_model_url`, `wppr_model_lite_url` and `wppr_model_credit` for a real 3D model.

**A page built from blocks:** create a page, open the pattern inserter and choose **Watch showcase with 3D model** (category **Watch brand**). It adds a heading, text, the **3D Watch** block and three feature columns. In the block, pick a watch or leave it on the newest one. The block shows the real model when the Watch has a full web address in its model field (for example a file from the media library), and a watch built in code otherwise. The 3D model is drawn on the page itself, not in the editor.

An optional `WPPR_GITHUB_TOKEN` constant in `wp-config.php` raises the GitHub API rate limit.

## Getting started

Requires Node.js 22 or newer. The plugin also needs PHP 7.4+ and Composer.

### The React app

```bash
npm install
cp .env.example .env.development   # set VITE_WP_URL
npm run dev
```

Open http://localhost:5173. Without WordPress the app runs on the bundled snapshot.

| Variable | Description |
|---|---|
| `VITE_WP_URL` | WordPress address without a trailing slash, for example `http://react.local` |
| `VITE_SITE_URL` | Public address of the front end, used for canonical links and social images |

### Connecting a local WordPress

1. Create a site in [Local](https://localwp.com) and start it.
2. Build and install the plugin:
   ```bash
   cd plugin/wp-post-reactions
   composer install
   npm install
   npm run build
   ```
   Then link the folder into `wp-content/plugins` and activate **WP Post Reactions**.
3. In **Settings → Permalinks** choose **Post name** and save.
4. Add posts with featured images and categories, and watches under **Watches → Add New**.
5. Check that `<your-site>/wp-json/wp/v2/posts?_embed` and `/wp-json/wp/v2/watches` return JSON.
6. Set `VITE_WP_URL` and restart `npm run dev`.

Reload the page after starting WordPress. The badge changes from `snapshot` to `live WP API`.

### Filling WordPress with the demo content (optional)

A WP-CLI script creates the categories, posts, cover images and watches from `public/*.json`. Run it from the site shell of Local, and start with a dry run that only prints the plan:

```bash
wp eval-file /path/to/wp-font/scripts/seed-wordpress.php dry cleanup
wp eval-file /path/to/wp-font/scripts/seed-wordpress.php cleanup
```

Words after the path: `dry` changes nothing, `cleanup` moves other posts to the trash, `media` uploads the `.glb` files to the media library. It matches items by slug, so running it again updates instead of duplicating.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Unit and component tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) |
| `npm run check` | Lint, unit tests and build |
| `npm run qa` | Everything above plus browser tests |

The first browser test run needs a browser: `npx playwright install chromium`.

## Project structure

| Path | What it does |
|---|---|
| `src/App.jsx` | Page composition and routes: first page, collection, journal, post, how it works |
| `src/api/` | The only place that calls WordPress, with the snapshot fallback |
| `src/hooks/` | `useWpData` (posts, post, categories, watches), `useReactions`, `useHashRoute`, `useDocumentMeta` |
| `src/components/` | Pages (`ShowcasePage`, `WatchesPage`, `PostPage`, `ArchitecturePage`) and small parts (header, cards, filter, reactions, demo notice) |
| `src/components/WatchViewer.jsx` | The lazy 3D viewer with adaptive loading |
| `src/three/` | `buildWatch` (a watch from basic shapes) and `loadWatchModel` (`.glb` loader) |
| `src/utils/` | Pure helpers: posts, watches, SEO metadata, motion (GSAP), network plan, WebGL check |
| `src/brand.js` | The brand name, in one place |
| `public/*.json` | Snapshot data in the WordPress API shape |
| `public/models/chronograph/` | The 3D model (full and light) with its license |
| `public/img/` | Cover images of the snapshot posts |
| `plugin/wp-post-reactions/` | The WordPress plugin |
| `scripts/seed-wordpress.php` | WP-CLI script that fills WordPress with the demo content |
| `tests/e2e/` | Browser tests, WordPress is mocked |
| `docs/screenshots/` | Images used in this readme |
| `.github/workflows/ci.yml` | CI pipeline |
| `CLAUDE.md` | Rules for the AI assistant |

## Testing

All of these run locally and in CI.

| Layer | Tool | What it covers |
|---|---|---|
| Unit | Vitest | API layer (live, fallback, filtering, lookup by slug), hooks, routing, SEO metadata, watch and network helpers, model loader, motion helpers |
| Component | Vitest and Testing Library | Header and navigation, demo notice, reactions, collection page, architecture page |
| Browser (e2e) | Playwright, Chromium | Whole pages in a real browser: snapshot and live modes, filter and search, opening a post, reload on a post URL, unknown posts, reactions, the demo notice, the 3D viewer, the architecture page |
| PHP standards | PHPCS with WordPress rules | All plugin PHP code |
| JavaScript standards | ESLint | The app (`npm run lint`) and the block code (`npm run lint:js` in the plugin) |
| Build | Vite, `wp-scripts` | The app and the blocks must build |

At the time of writing there are 88 unit and component tests in 17 files and 24 browser tests in 6 files.

How the browser tests work:

- **WordPress is mocked at the network level** (`page.route`). Tests can simulate WordPress being down, a live WordPress, and a live WordPress without the plugin, so no real WordPress is needed
- **The 3D viewer is tested for real.** The browser uses software WebGL (SwiftShader), so the canvas is drawn on CI machines without a graphics card. Tests check that the canvas appears, the model file loads without errors, and that two screenshots of the canvas differ because the hands move. They skip themselves if WebGL is not available
- **Tests run in parallel, but with few workers**, because software WebGL is heavy. The timeout is longer for the same reason

Commands:

```bash
npm test                 # unit and component tests
npm run test:e2e         # browser tests
npm run qa               # lint, unit tests, build and browser tests
cd plugin/wp-post-reactions
composer lint            # PHP coding standards
npm run lint:js          # block code
```

## CI

GitHub Actions runs two jobs on every pull request and every push to `main`:

- **`check`**: Node 22, `npm ci`, lint, unit tests, build, Playwright browser install, browser tests. The Playwright report is uploaded as an artifact
- **`plugin`**: PHP 8.2, `composer install`, PHPCS, Node 22, `npm ci`, ESLint for the blocks and the block build

`main` is protected by a ruleset: changes go through a pull request, and both `check` and `plugin` must pass before merge. The public demo is hosted on Vercel.

## AI-assisted workflow

I use AI (Claude) as a tool, not as an author. I read and review all of the code at every stage: the plan before any code is written, the generated changes, the test and CI results, and the full diff before each commit.

- **Rules for the tool** live in [`CLAUDE.md`](./CLAUDE.md): stack, commands, architecture boundaries, code style, and what the tool must never do (commit, push, add dependencies without asking).
- **Plan first.** Larger changes start as a short plan that I approve before any code is written.
- **Architecture first.** Before accepting a change I check which layer it belongs to (api, hook, component, util). The same boundaries are written in `CLAUDE.md`, so the tool follows them.
- **Review everything.** AI output goes through the same checks as any code: ESLint, unit tests, browser tests and CI on every pull request. I do not merge what I cannot explain.
- **Humans commit.** Commits, pushes and pull requests are done manually.
- **Caught by review and checks:** ESLint rejected a `setState` call inside an effect in AI-written code, and it was rewritten to derive loading state instead. Review also found that the post page depended on the filtered list, which broke direct links, so it now loads by slug. A browser test caught a race where the page heading was read before navigation finished.

## Known limitations

- **No server rendering.** The front end is a single-page app with hash routes (`#/post/slug`). Search engines and link previews see the same HTML for every page. For full SEO the app would need build-time prerendering (for example `vike` or `vite-react-ssg`, rebuilt by a webhook when content changes), a framework such as Next.js or Astro, or pages rendered by WordPress itself. Metadata is already set per page in the browser, and the SEO code can be reused
- **Three.js is heavy.** The viewer chunk is about 700 KB and the full model about 2.4 MB (the light one is about 1 MB). Both load only when a 3D view is on screen, but a first visit on a slow connection still takes time
- **Model files in live mode.** A model file from the WordPress media library is on another address than the React app, so the browser needs a CORS header on that file. Without it the viewer shows the simple built watch. The snapshot and the hosted demo serve the files from the app itself
- **The scene code exists twice.** The plugin has its own copy of the watch scene (`plugin/wp-post-reactions/src/watch-3d/three`) so it can be installed without the React app. Changes to the scene have to be made in both places
- **The snapshot is static** and does not update when content changes in WordPress
- **Lists load the first 12 items**, there is no pagination yet
- **Hash routing** is used instead of a router library
- **The hosted demo has no live WordPress**, so reactions are only available locally

## Credits and licenses

- **3D model:** "Chronograph Watch" by Eric Chadwick (Darmstadt Graphics Group), based on "Chronograph Watch Mudmaster" by graphiccompressor, from the Khronos glTF sample assets, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Converted and compressed for the web (full and light versions). Details are in `public/models/chronograph/`.
- **Brand:** Kairos is an invented brand for this demo.
- **Trademarks:** this is an unofficial concept made for a portfolio. Casio and G-Shock are trademarks of Casio Computer Co., Ltd. This project is not connected with Casio and uses no Casio logos or photos.
- **Code:** the plugin is licensed GPL-2.0-or-later.
