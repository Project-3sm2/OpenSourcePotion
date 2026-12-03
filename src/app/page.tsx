'use client';

import { useEffect, useRef, useState } from 'react';
import Editor from '@/components/Editor';
import Sidebar from '@/components/Sidebar';
import {
  apiCreatePage,
  apiDeletePage,
  apiListPages,
  apiUpdatePage,
  loadLocalPages,
  localSeedPages,
  saveLocalPages,
} from '@/lib/client-api';
import { newPage, type Block, type PageDoc } from '@/lib/types';

export default function Home() {
  const [pages, setPages] = useState<PageDoc[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const loaded = useRef(false);

  // Primary store is the backend API; localStorage is only an offline fallback.
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    (async () => {
      try {
        const fromApi = await apiListPages();
        setPages(fromApi);
        setActiveId(fromApi[0]?.id ?? null);
        saveLocalPages(fromApi);
        setOffline(false);
      } catch {
        const local = loadLocalPages() ?? localSeedPages();
        setPages(local);
        setActiveId(local[0]?.id ?? null);
        setOffline(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistLocal = (next: PageDoc[]) => {
    setPages(next);
    saveLocalPages(next);
  };

  const syncUpdate = (id: string, patch: { title?: string; blocks?: Block[] }) => {
    apiUpdatePage(id, patch)
      .then(() => setOffline(false))
      .catch(() => setOffline(true));
  };

  const handleCreate = async () => {
    try {
      const page = await apiCreatePage('Untitled');
      const next = [page, ...pages];
      persistLocal(next);
      setActiveId(page.id);
      setOffline(false);
    } catch {
      const page = newPage('Untitled');
      persistLocal([page, ...pages]);
      setActiveId(page.id);
      setOffline(true);
    }
  };

  const handleRename = (id: string, title: string) => {
    const next = pages.map((p) => (p.id === id ? { ...p, title } : p));
    persistLocal(next);
    syncUpdate(id, { title });
  };

  const handleDelete = async (id: string) => {
    const next = pages.filter((p) => p.id !== id);
    persistLocal(next);
    if (activeId === id) setActiveId(next[0]?.id ?? null);
    try {
      await apiDeletePage(id);
      setOffline(false);
    } catch {
      setOffline(true);
    }
  };

  const handleTitleChange = (title: string) => {
    if (!activeId) return;
    persistLocal(pages.map((p) => (p.id === activeId ? { ...p, title } : p)));
    syncUpdate(activeId, { title });
  };

  const handleBlocksChange = (blocks: Block[]) => {
    if (!activeId) return;
    persistLocal(pages.map((p) => (p.id === activeId ? { ...p, blocks } : p)));
    syncUpdate(activeId, { blocks });
  };

  const activePage = pages.find((p) => p.id === activeId) ?? null;

  return (
    <div className="app">
      <Sidebar
        pages={pages}
        activeId={activeId}
        search={search}
        offline={offline}
        onSearchChange={setSearch}
        onSelect={setActiveId}
        onCreate={handleCreate}
        onRename={handleRename}
        onDelete={handleDelete}
      />
      <main className="main">
        {loading ? (
          <div className="loading">Loading Portion…</div>
        ) : activePage ? (
          <Editor
            page={activePage}
            onTitleChange={handleTitleChange}
            onBlocksChange={handleBlocksChange}
          />
        ) : (
          <div className="empty">
            No pages yet. Create one from the sidebar to get started.
          </div>
        )}
      </main>
    </div>
  );
}
