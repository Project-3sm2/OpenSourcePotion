# Portion

**Portion is an open-source alternative to Notion — a small, original notes
and pages app with a real block editor and a built-in backend.**

Write pages made of blocks: headings, lists, to-dos, quotes, and plain text.
Create, rename, and delete pages from the sidebar, search them by title, and
everything is saved through Portion's own API — no account or external
database needed to run it locally.

Portion was built from the public findings of reverse-engineering
`notion.com` with REA (morluto/rea). All code here is original. No Notion
source code, assets, or fonts are copied.

> **New:** [Portion for Open Source](/for-open-source) — Portion is open
> source and **free for everyone, for lifetime**. If you contribute to
> open source, join us there. See the [Portion for Open
> Source](#portion-for-open-source) section below.

## Features

- **Block editor** — paragraph, Heading 1/2/3, bulleted list, numbered list,
  to-do checkbox, quote, divider
- **Pages** — create, rename, and delete pages from the sidebar; search by title
- **Slash menu** — type `/` at the start of an empty line to change a block's
  type; Enter for a new block, Backspace on an empty block to delete it,
  Arrow Up/Down to move between blocks
- **Real backend** — pages and blocks are saved through a built-in JSON-backed
  API; localStorage is only an offline fallback, not the primary store
- **Portion for Open Source** — public landing page at `/for-open-source`
  with an application form backed by `POST /api/applications`
- **Light, original styling** — written from scratch with system fonts only

## Tech stack

| Layer | Choice |
| ----- | ------ |
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript |
| Build | Turbopack (`next build`) |
| Backend | Next.js Route Handlers, no external services |
| Storage | Server-side JSON files (`data/pages.json`, `data/applications.json`) |
| Styling | Plain CSS, no framework |

## Screenshots

Screenshots are coming soon. In the meantime, run the app locally — see
[Quick start](#quick-start) — and the editor, sidebar, and
`/for-open-source` page will speak for themselves. Please do not open a PR
adding screenshots you did not take from this codebase.

## Quick start

Prerequisites: Node.js 18 or newer and npm.

```bash
git clone https://github.com/Project-3sm2/OpenSourcePotion.git
cd OpenSourcePotion
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

On first run the server creates `data/` (gitignored) and seeds it with a
Welcome page and a Getting started page.

## Project structure

```text
.
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── LICENSE
├── package.json            Next.js app (name: portion)
├── next.config.mjs
├── tsconfig.json
├── .github/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/
│       ├── bug_report.md
│       └── feature_request.md
├── src/app/
│   ├── layout.tsx          Browser title: "Portion — Notes & Pages"
│   ├── page.tsx            App shell (client): loads/saves through the API
│   ├── globals.css         Original light styling
│   ├── for-open-source/
│   │   └── page.tsx        Portion for Open Source landing page
│   └── api/
│       ├── pages/route.ts              GET list / POST create
│       ├── pages/[id]/route.ts         GET / PATCH / PUT / DELETE one page
│       ├── pages/[id]/blocks/route.ts          GET / POST blocks
│       ├── pages/[id]/blocks/[blockId]/route.ts  PATCH / DELETE one block
│       └── applications/route.ts       GET list / POST submit application
├── src/lib/
│   ├── types.ts            Page / Block / Application types and helpers
│   ├── seed.ts             Welcome + Getting started seed pages
│   ├── server-store.ts     Server-only JSON file store (Node fs)
│   └── client-api.ts       fetch wrappers + localStorage offline fallback
└── src/components/
    ├── Sidebar.tsx         Pages list, search, rename, delete
    ├── Editor.tsx          Title + blocks, slash menu, keyboard handling
    ├── BlockRow.tsx        One editable block
    ├── SlashMenu.tsx       "/" block-type picker
    └── ApplicationForm.tsx Portion for Open Source apply form
```

## API

Base URL: `/api/pages` for pages, `/api/applications` for open-source
applications. All responses are JSON. Pages are sorted by `updatedAt`
descending.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/pages` | List all pages |
| POST | `/api/pages` | Create a page. Body: `{ "title"?: string }` → `201` + the page |
| GET | `/api/pages/:id` | Get one page (`404` if missing) |
| PATCH | `/api/pages/:id` | Update a page. Body: `{ "title"?: string, "blocks"?: Block[] }` |
| PUT | `/api/pages/:id` | Same as PATCH |
| DELETE | `/api/pages/:id` | Delete a page → `204` |
| GET | `/api/pages/:id/blocks` | List a page's blocks |
| POST | `/api/pages/:id/blocks` | Add a block. Body: `{ "type"?: BlockType, "content"?: string, "checked"?: boolean }` → `201` + the block |
| PATCH | `/api/pages/:id/blocks/:blockId` | Update a block. Body: `{ "type"?: BlockType, "content"?: string, "checked"?: boolean }` |
| DELETE | `/api/pages/:id/blocks/:blockId` | Delete a block → `204` |
| GET | `/api/applications` | List Portion for Open Source applications (newest first) |
| POST | `/api/applications` | Submit an application. Body: `{ "name": string, "email": string, "repoUrl": string, "category": ApplicationCategory, "message"?: string }` → `201` + the application. Validates name, email, a `github.com/owner/repo` URL, and category; `400` + `{ "error" }` otherwise |

### Shapes

```ts
type BlockType =
  | 'paragraph' | 'h1' | 'h2' | 'h3' | 'bullet'
  | 'numbered' | 'todo' | 'quote' | 'divider';

interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean; // to-do blocks only
}

interface Page {
  id: string;
  title: string;
  blocks: Block[];
  createdAt: number;
  updatedAt: number;
}

type ApplicationCategory =
  | 'maintainer' | 'core-contributor' | 'active-contributor'
  | 'community-builder' | 'critical-infrastructure' | 'other';

interface Application {
  id: string;
  name: string;
  email: string;
  repoUrl: string;
  category: ApplicationCategory;
  message: string;
  createdAt: number;
}
```

### Examples

```bash
curl http://localhost:3000/api/pages
curl -X POST http://localhost:3000/api/pages \
  -H 'Content-Type: application/json' -d '{"title": "My first page"}'
curl -X PATCH http://localhost:3000/api/pages/<id> \
  -H 'Content-Type: application/json' -d '{"title": "Renamed"}'
curl -X DELETE http://localhost:3000/api/pages/<id>
curl -X POST http://localhost:3000/api/applications \
  -H 'Content-Type: application/json' \
  -d '{"name": "Ada", "email": "ada@example.org", "repoUrl": "https://github.com/owner/repo", "category": "maintainer", "message": "Maintains a small library."}'
```

## Portion for Open Source

The public landing page at `/for-open-source` is for open-source
contributors. Portion is open source and free for everyone, for lifetime —
there is no time limit and nothing to pay for, ever. Its copy is
original Portion copy, modeled on the *structure* (hero offer, five
eligibility categories, "apply anyway" note, how-it-works, apply form) of
Claude's open-source program page — no Claude text is copied, and it claims
no Claude/Anthropic benefit.

Who should apply (see the page for the full wording and thresholds):

- **Maintainers & library authors** — 500+ dependent repos, 100+ dependent
  packages, or 200k+ monthly downloads
- **Core contributors** — listed committer/maintainer on large projects such
  as CPython, Rust, Node.js, Apache, CNCF, Kubernetes, the Linux kernel,
  Django, or Rails
- **Active contributors** — 100+ merged PRs in repos you don't own in the
  last 12 months
- **Community builders** — 20+ unique outside contributors with merged PRs
  in the last 12 months
- **Critical infrastructure** — OpenSSF criticality score of 0.4 or higher

Don't quite fit? Apply anyway — every application is reviewed by a person.
Submissions go to `POST /api/applications` and are stored in
`data/applications.json` via the same JSON file-store pattern as pages
(`src/lib/server-store.ts`). The page is linked from the sidebar footer.

## Storage

The backend is a server-side JSON file store
(`src/lib/server-store.ts`, files `data/pages.json` and
`data/applications.json`). There is no external database and no
authentication in this MVP — anyone who can reach the server can read and
edit pages. That is a deliberate MVP limit; do not expose this app publicly
without adding auth first.

## Roadmap

Planned, not yet built — contributions welcome (see
[CONTRIBUTING.md](CONTRIBUTING.md)):

- [ ] Accounts and authentication
- [ ] A real database (replacing the JSON file store)
- [ ] Sharing pages and real-time collaboration
- [ ] Page history and trash/restore
- [ ] Import/export (Markdown, HTML)
- [ ] More block types (images, tables, code)
- [ ] Mobile-friendly editor and dark mode
- [ ] Screenshots and a hosted demo for this README

## Contributing

We welcome contributions — bug fixes, docs, new block types, and tests.
Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, and our
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Good first issues are labeled
`good first issue`.

## Links

- Repository: https://github.com/Project-3sm2/OpenSourcePotion
- Issues: https://github.com/Project-3sm2/OpenSourcePotion/issues
- Portion for Open Source: run the app and open `/for-open-source`
- License: [MIT](LICENSE)
