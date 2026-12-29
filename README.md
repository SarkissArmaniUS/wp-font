# WP Front

[![CI](https://github.com/SarkissArmaniUS/wp-font/actions/workflows/ci.yml/badge.svg)](https://github.com/SarkissArmaniUS/wp-font/actions/workflows/ci.yml)

A React frontend for a headless WordPress site. Posts, categories and images come from the WordPress REST API; the interface is a separate Vite app with its own design.

## Features

- Post list with category filter and debounced search
- Single post page loaded by slug, so direct links always work
- Two data modes with a visible badge:
  - **live**: data from WordPress (`/wp-json/wp/v2`)
  - **snapshot**: bundled JSON used when WordPress is unreachable
- External HTML is sanitized with DOMPurify before rendering
- Unit, component and end-to-end tests, plus CI on every pull request

## Stack

React 19, Vite, ESLint, Vitest, Testing Library, Playwright, GitHub Actions.

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
cp .env.example .env.development   # set VITE_WP_URL
npm run dev
```

Open http://localhost:5173.

### Environment

| Variable | Description |
|---|---|
| `VITE_WP_URL` | WordPress address without a trailing slash, for example `http://react.local` |

If WordPress is stopped or the variable is empty, the app falls back to `public/posts.json` and `public/categories.json`.

### Connecting a local WordPress

1. Create a site in [Local](https://localwp.com) and start it.
2. In WordPress, open **Settings → Permalinks**, choose **Post name** and save.
3. Add a few categories and posts with featured images and excerpts.
4. Check that `<your-site>/wp-json/wp/v2/posts?_embed` returns JSON.
5. Set `VITE_WP_URL` and restart `npm run dev` (Vite reads env files on startup).

Reload the page after starting WordPress. The badge changes from `snapshot` to `live WP API`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Unit and component tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |
| `npm run check` | Lint, unit tests and build |
| `npm run qa` | Everything above plus e2e |

First e2e run needs a browser: `npx playwright install chromium`.

## Project structure

```
src/
  api/          WordPress REST client with snapshot fallback
  components/   Header, CategoryFilter, PostList, PostCard, PostPage
  hooks/        Data loading and hash routing
  utils/        Post helpers and HTML sanitizing
  test/         Test setup and fixtures
public/
  posts.json, categories.json   Snapshot data in WordPress API shape
tests/e2e/      Playwright tests (WordPress is mocked)
```

## Architecture

The app is split into layers with one direction of dependencies: components → hooks → api.

- **API layer** (`src/api`): the only place that knows about WordPress URLs, query parameters and the snapshot fallback. Switching to another backend or adding an endpoint touches one folder.
- **Hooks** (`src/hooks`): data loading, debounce and cancellation of stale requests. Components get ready state (`posts`, `loading`, `live`) and do not call `fetch`.
- **Components** (`src/components`): presentational, receive data through props, easy to test in isolation.
- **Utils** (`src/utils`): pure helpers and HTML sanitizing.
- **Data shape**: the snapshot files mirror the real WordPress response (`_embed`), so live and fallback modes share the same code path.

### How it can grow

- New content types (pages, products): add a function in `src/api`, a hook, and a component. Existing layers stay untouched.
- Pagination and caching: the `usePosts` hook is the single place to add them (for example with TanStack Query).
- Routing: the small hash router can be replaced with React Router without changing components, because only `useHashRoute` knows about it.
- SEO and server rendering would require a framework such as Next.js; the API layer and components can be reused.

## Testing

- **Unit and component tests** mock `fetch` and cover the API layer (live, fallback, filtering, lookup by slug), helpers and components.
- **E2E tests** run the app in Chromium. They mock WordPress at the network level, so no local WordPress is needed. They cover snapshot and live modes, filtering, search, opening a post, reload on a post URL and unknown posts.

## CI

GitHub Actions runs lint, unit tests, build and e2e tests on pull requests and on pushes to `main`. The `main` branch is protected: changes go through a pull request with a passing `check`.

## AI-assisted workflow

I use AI (Claude) as a tool, not as an author. I read and review all of the code at every stage: the plan before any code is written, the generated changes, the test and CI results, and the full diff before each commit.

- **Rules for the tool** live in [`CLAUDE.md`](./CLAUDE.md): stack, commands, architecture boundaries, code style, and what the tool must never do (commit, push, add dependencies without asking).
- **Plan first.** Larger changes start as a short plan that I approve before any code is written.
- **Architecture first.** Before accepting a change I check which layer it belongs to (api, hook, component, util). The same boundaries are written in `CLAUDE.md`, so the tool follows them.
- **Review everything.** AI output goes through the same checks as any code: ESLint, unit tests, end-to-end tests and CI on every pull request. I do not merge what I cannot explain.
- **Humans commit.** Commits, pushes and pull requests are done manually.
- **Caught by review and checks:** ESLint rejected a `setState` call inside an effect in AI-written code, and it was rewritten to derive loading state instead. Review also found that the post page depended on the filtered list, which broke direct links, so it now loads by slug.

## Known limitations

- Hash-based routing instead of a router library
- The list loads the first 12 posts (no pagination yet)
- The snapshot is static and does not update automatically
