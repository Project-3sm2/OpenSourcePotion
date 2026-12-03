import { seedPages } from './seed';
import type { Block, BlockType, PageDoc } from './types';

const LOCAL_KEY = 'portion-pages-v1';

async function req<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function apiListPages(): Promise<PageDoc[]> {
  return req<PageDoc[]>('/api/pages');
}

export async function apiGetPage(id: string): Promise<PageDoc> {
  return req<PageDoc>(`/api/pages/${id}`);
}

export async function apiCreatePage(title?: string): Promise<PageDoc> {
  return req<PageDoc>('/api/pages', {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export async function apiUpdatePage(
  id: string,
  patch: { title?: string; blocks?: Block[] },
): Promise<PageDoc> {
  return req<PageDoc>(`/api/pages/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function apiDeletePage(id: string): Promise<void> {
  await req(`/api/pages/${id}`, { method: 'DELETE' });
}

export async function apiAddBlock(
  pageId: string,
  input: { type?: BlockType; content?: string; checked?: boolean },
): Promise<Block> {
  return req<Block>(`/api/pages/${pageId}/blocks`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function apiUpdateBlock(
  pageId: string,
  blockId: string,
  patch: { type?: BlockType; content?: string; checked?: boolean },
): Promise<Block> {
  return req<Block>(`/api/pages/${pageId}/blocks/${blockId}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function apiDeleteBlock(pageId: string, blockId: string): Promise<void> {
  await req(`/api/pages/${pageId}/blocks/${blockId}`, { method: 'DELETE' });
}

// --- Offline fallback (localStorage cache only) ---

export function loadLocalPages(): PageDoc[] | null {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PageDoc[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLocalPages(pages: PageDoc[]): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(pages));
  } catch {
    // Storage full or unavailable — the API is the primary store.
  }
}

export function localSeedPages(): PageDoc[] {
  const seeded = seedPages();
  saveLocalPages(seeded);
  return seeded;
}
