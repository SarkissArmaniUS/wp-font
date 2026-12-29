# CLAUDE.md

Rules for AI tools working in this repository.

## Project

React + Vite frontend for a headless WordPress site. Data comes from the WordPress REST API with a static snapshot fallback (`public/posts.json`, `public/categories.json`).

## Commands

- `npm run dev` start the dev server
- `npm run check` lint, unit tests, build (run before finishing any task)
- `npm run test:e2e` Playwright tests
- `npm run qa` full run including e2e

## Structure

- `src/api/wp.js` all WordPress requests and the snapshot fallback
- `src/hooks/` data and routing hooks
- `src/components/` presentational components
- `src/utils/post.js` helpers and HTML sanitizing
- `tests/e2e/` Playwright tests, WordPress is mocked

## Architecture

- Dependencies point one way: components -> hooks -> api. Never import upward.
- Before a change, name the layer it belongs to. If it fits no layer, ask before creating one.
- New data sources go through `src/api` and get a matching hook; components stay presentational.
- Prefer extending existing modules over adding parallel ones.

## Code rules

- JavaScript with JSX, function components and hooks only.
- Comments in English, short and general. No Cyrillic in code, comments or log messages.
- Keep API access in `src/api`. Components must not call `fetch` directly.
- Always pass external HTML through `sanitize()` before `dangerouslySetInnerHTML`.
- Do not call `setState` synchronously inside `useEffect` (ESLint rule `react-hooks/set-state-in-effect`).
- Keep `public/posts.json` in the same shape as the real WordPress response (with `_embed`).
- Do not add dependencies without asking first.

## Workflow

- Plan first: describe the change and the files involved, then wait for approval on larger tasks.
- Make small, focused changes. Do not refactor unrelated code.
- Add or update tests with every behavior change.
- Run `npm run check` before reporting a task as done. Report real results, not assumptions.
- Never run `git commit`, `git push` or open pull requests. The developer does this manually.
- Never edit `.env` files with secrets, `package-lock.json` by hand, or files under `.github/` without being asked.

## Review checklist

- Does the change work in both live and snapshot mode?
- Are loading, empty and error states handled?
- Is user-visible text English?
- Do all tests and lint pass?
