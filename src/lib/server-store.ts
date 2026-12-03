import { promises as fs } from 'fs';
import path from 'path';
import {
  newBlock,
  newPage,
  uid,
  type Application,
  type ApplicationCategory,
  type Block,
  type BlockType,
  type PageDoc,
} from './types';
import { seedPages } from './seed';

// Server-only JSON file store. The data/ directory is gitignored; on first
// run it is created and seeded with the welcome pages.
const DATA_FILE = path.join(process.cwd(), 'data', 'pages.json');

async function writePages(pages: PageDoc[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(pages, null, 2), 'utf8');
}

async function readPages(): Promise<PageDoc[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as PageDoc[];
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Missing or corrupt file: fall through and re-seed.
  }
  const seeded = seedPages();
  await writePages(seeded);
  return seeded;
}

function touch(page: PageDoc): PageDoc {
  return { ...page, updatedAt: Date.now() };
}

export async function listPages(): Promise<PageDoc[]> {
  const pages = await readPages();
  return [...pages].sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getPage(id: string): Promise<PageDoc | null> {
  const pages = await readPages();
  return pages.find((p) => p.id === id) ?? null;
}

export async function createPage(title?: string): Promise<PageDoc> {
  const pages = await readPages();
  const page = newPage(title && title.trim() ? title.trim() : 'Untitled');
  pages.unshift(page);
  await writePages(pages);
  return page;
}

export async function updatePage(
  id: string,
  patch: { title?: string; blocks?: Block[] },
): Promise<PageDoc | null> {
  const pages = await readPages();
  const index = pages.findIndex((p) => p.id === id);
  if (index === -1) return null;
  const updated = touch({
    ...pages[index],
    ...(typeof patch.title === 'string' ? { title: patch.title } : {}),
    ...(Array.isArray(patch.blocks) ? { blocks: patch.blocks } : {}),
  });
  pages[index] = updated;
  await writePages(pages);
  return updated;
}

export async function deletePage(id: string): Promise<boolean> {
  const pages = await readPages();
  const next = pages.filter((p) => p.id !== id);
  if (next.length === pages.length) return false;
  await writePages(next);
  return true;
}

export async function addBlock(
  pageId: string,
  input: { type?: BlockType; content?: string; checked?: boolean },
): Promise<Block | null> {
  const page = await getPage(pageId);
  if (!page) return null;
  const block = newBlock(input.type ?? 'paragraph', input.content ?? '');
  if (typeof input.checked === 'boolean') block.checked = input.checked;
  await updatePage(pageId, { blocks: [...page.blocks, block] });
  return block;
}

export async function updateBlock(
  pageId: string,
  blockId: string,
  patch: { type?: BlockType; content?: string; checked?: boolean },
): Promise<Block | null> {
  const page = await getPage(pageId);
  if (!page) return null;
  const index = page.blocks.findIndex((b) => b.id === blockId);
  if (index === -1) return null;
  const updated: Block = {
    ...page.blocks[index],
    ...(patch.type ? { type: patch.type } : {}),
    ...(typeof patch.content === 'string' ? { content: patch.content } : {}),
    ...(typeof patch.checked === 'boolean' ? { checked: patch.checked } : {}),
  };
  const blocks = [...page.blocks];
  blocks[index] = updated;
  await updatePage(pageId, { blocks });
  return updated;
}

export async function deleteBlock(pageId: string, blockId: string): Promise<boolean> {
  const page = await getPage(pageId);
  if (!page) return false;
  const blocks = page.blocks.filter((b) => b.id !== blockId);
  if (blocks.length === page.blocks.length) return false;
  await updatePage(pageId, { blocks });
  return true;
}

// --- Portion for Open Source applications ---------------------------------
// Same JSON file-store pattern as pages, in a separate file so page data and
// applications never mix. No auth in this MVP; submissions are stored as-is.
const APPLICATIONS_FILE = path.join(process.cwd(), 'data', 'applications.json');

async function readApplications(): Promise<Application[]> {
  try {
    const raw = await fs.readFile(APPLICATIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Application[];
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Missing or corrupt file: start empty.
  }
  return [];
}

async function writeApplications(apps: Application[]): Promise<void> {
  await fs.mkdir(path.dirname(APPLICATIONS_FILE), { recursive: true });
  await fs.writeFile(APPLICATIONS_FILE, JSON.stringify(apps, null, 2), 'utf8');
}

export async function listApplications(): Promise<Application[]> {
  const apps = await readApplications();
  return [...apps].sort((a, b) => b.createdAt - a.createdAt);
}

export async function createApplication(input: {
  name: string;
  email: string;
  repoUrl: string;
  category: ApplicationCategory;
  message: string;
}): Promise<Application> {
  const apps = await readApplications();
  const app: Application = {
    id: uid(),
    name: input.name,
    email: input.email,
    repoUrl: input.repoUrl,
    category: input.category,
    message: input.message,
    createdAt: Date.now(),
  };
  apps.unshift(app);
  await writeApplications(apps);
  return app;
}
