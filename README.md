# Portion

Portion is a Notion-inspired notes and pages app — an original, small block
editor with a real backend. It was built from the public findings of
reverse-engineering `notion.com` with REA (morluto/rea); see
`../../notion-rea-analysis/REA-notion-website-report.md` in this workspace for
that analysis. All code here is original. No Notion source code, assets, or
fonts are copied.

Inspired by the REA findings, Portion follows the same broad stack shape:
Next.js + React + TypeScript, server-rendered pages, and a JSON-backed API —
kept deliberately small for this MVP.

## Features

- Sidebar with a pages list, title search, create / rename / delete page
- Block editor: paragraph, Heading 1/2/3, bulleted list, numbered list,
  to-do checkbox, quote, divider
- Slash `/` menu to change a block's type, Enter for a new block, Backspace
  on an empty block to delete it, Arrow Up/Down to move between blocks
- Pages and blocks saved through the built-in API; localStorage is only an
  offline fallback, not the primary store
- Light, Notion-like styling written from scratch (system fonts only)

## Run it

```bash
cd apps/portion
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

On first run the server creates `data/pages.json` (gitignored) and seeds it
with a Welcome page and a Getting started page.

## API

Base URL: `/api/pages`. All responses are JSON. Pages are sorted by
`updatedAt` descending.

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
```

### Examples

```bash
curl http://localhost:3000/api/pages
curl -X POST http://localhost:3000/api/pages \
  -H 'Content-Type: application/json' -d '{"title": "My first page"}'
curl -X PATCH http://localhost:3000/api/pages/<id> \
  -H 'Content-Type: application/json' -d '{"title": "Renamed"}'
curl -X DELETE http://localhost:3000/api/pages/<id>
```

## Portion for Open Source

The public landing page at `/for-open-source` offers 6 months of free
Portion Pro to open-source contributors. It is original Portion copy, modeled
on the *structure* (hero offer, five eligibility categories, "apply anyway"
note, how-it-works, apply form) of Claude's open-source program page — no
Claude text is copied, and it claims no Claude/Anthropic benefit.

- Page: `src/app/for-open-source/page.tsx`, form: `src/components/ApplicationForm.tsx`
- Categories: maintainer / library author, core contributor, active
  contributor, community builder, critical infrastructure (plus "something
  else" — borderline cases are reviewed by a person, as the page says)
- Submissions go to `POST /api/applications` and are stored in
  `data/applications.json` via the same JSON file-store pattern as pages
  (`src/lib/server-store.ts`). The page is linked from the sidebar footer.
  No auth is needed for this MVP form.

## Storage

The backend is a server-side JSON file store
(`src/lib/server-store.ts`, file `data/pages.json`). There is no external
database and no authentication in this MVP — anyone who can reach the server
can read and edit pages. That is a deliberate MVP limit; do not expose this
app publicly without adding auth first.

## Structure

```text
apps/portion/
  package.json            Next.js app (name: portion)
  src/app/
    layout.tsx            Browser title: "Portion — Notes & Pages"
    page.tsx              App shell (client): loads/saves through the API
    globals.css           Original light styling
    api/pages/route.ts    GET list / POST create
    api/pages/[id]/route.ts        GET / PATCH / PUT / DELETE one page
    api/pages/[id]/blocks/route.ts          GET / POST blocks
    api/pages/[id]/blocks/[blockId]/route.ts  PATCH / DELETE one block
  src/lib/
    types.ts              Page / Block types and helpers
    seed.ts               Welcome + Getting started seed pages
    server-store.ts       Server-only JSON file store (Node fs)
    client-api.ts         fetch wrappers + localStorage offline fallback
  src/components/
    Sidebar.tsx           Pages list, search, rename, delete
    Editor.tsx            Title + blocks, slash menu, keyboard handling
    BlockRow.tsx          One editable block
    SlashMenu.tsx         "/" block-type picker
```
