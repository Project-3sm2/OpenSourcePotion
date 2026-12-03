# Contributing to Portion

Thanks for helping make Portion better. This guide covers the short version:
fork, branch, run it locally, check your build, and open a pull request.

## How to contribute

1. **Fork** the repository: https://github.com/Project-3sm2/OpenSourcePotion
2. **Clone your fork** and create a branch from `main`:
   ```bash
   git clone https://github.com/<your-username>/OpenSourcePotion.git
   cd OpenSourcePotion
   git checkout -b fix/short-description
   ```
   Branch names: `fix/...` for bug fixes, `feat/...` for new features,
   `docs/...` for documentation.
3. **Run it locally** (Node.js 18+ and npm required):
   ```bash
   npm install
   npm run dev      # http://localhost:3000
   ```
   On first run the server creates `data/` (gitignored) and seeds it with
   sample pages. Do not commit anything under `data/`, `node_modules/`, or
   `.next/`.
4. **Make your change.** Keep it focused — one issue or feature per PR.
   Add or update docs (README, code comments) when behaviour changes.
5. **Check the build** before opening a PR:
   ```bash
   npm run build
   ```
   The build must pass. If you changed an API route, smoke-test it with
   `curl` against `npm start` (see the README's API examples).
6. **Open a pull request** against `main` in
   Project-3sm2/OpenSourcePotion. Fill in the PR template: what changed,
   why, and how you tested it. Link the issue it closes, if any.

## Code style

- TypeScript, strict mode. No `any` in new code unless there is no typed
  alternative — say why in a comment if you must.
- Follow the existing style: 2-space indentation, single quotes, semicolons.
  Keep components small and keep server-only code (Node `fs`, the JSON
  store) out of client components — it lives in `src/lib/server-store.ts`
  and the `src/app/api/` routes.
- Do not copy code, text, or assets from Notion, Claude, or any other
  product. Portion is original code; if you adapt an idea from elsewhere,
  write it in your own words and note the source in the PR.
- Do not commit secrets, API keys, or personal data. The app has no auth
  in this MVP — do not add a real credential to the repo to "make auth work".

## What good first issues look like

Good first issues are small, well-scoped, and labeled `good first issue`.
Typical examples:

- A small UI fix (spacing, a label, an empty state)
- A new block type following the existing `BlockRow` / `SlashMenu` pattern
- A README or error-message wording improvement
- A validation edge case in an API route, with a curl example in the PR

If you are unsure whether an idea fits, open an issue first and describe it
in a few sentences — a short discussion saves a rejected PR.

## Reporting bugs and requesting features

Use the issue templates in `.github/ISSUE_TEMPLATE/` (bug report /
feature request). Include steps to reproduce, what you expected, what
happened instead, and your Node/npm versions for bugs.

## Code of conduct

By participating, you agree to follow our
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Be kind, assume good intent, and
keep discussion on the work.
