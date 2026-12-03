import type { PageDoc } from '@/lib/types';

interface SidebarProps {
  pages: PageDoc[];
  activeId: string | null;
  search: string;
  offline: boolean;
  onSearchChange: (value: string) => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export default function Sidebar({
  pages,
  activeId,
  search,
  offline,
  onSearchChange,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}: SidebarProps) {
  const query = search.trim().toLowerCase();
  const visible = query
    ? pages.filter((p) => p.title.toLowerCase().includes(query))
    : pages;

  return (
    <aside className="sidebar">
      <h2>Portion</h2>
      <input
        className="search"
        type="search"
        placeholder="Search pages"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search pages"
      />
      <div className="page-list">
        {visible.map((page) => (
          <div
            key={page.id}
            className={`page-item ${page.id === activeId ? 'active' : ''}`}
            role="button"
            tabIndex={0}
            onClick={() => onSelect(page.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSelect(page.id);
            }}
          >
            <span className="title">{page.title || 'Untitled'}</span>
            <button
              className="icon-btn"
              title="Rename page"
              aria-label={`Rename ${page.title}`}
              onClick={(e) => {
                e.stopPropagation();
                const next = window.prompt('Rename page', page.title);
                if (next !== null) onRename(page.id, next);
              }}
            >
              ✎
            </button>
            <button
              className="icon-btn"
              title="Delete page"
              aria-label={`Delete ${page.title}`}
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm(`Delete "${page.title || 'Untitled'}"?`)) onDelete(page.id);
              }}
            >
              ×
            </button>
          </div>
        ))}
        {visible.length === 0 && <div className="empty">No pages found.</div>}
      </div>
      <button className="new-page-btn" onClick={onCreate}>
        + New page
      </button>
      <div className="sidebar-foot">
        {offline ? (
          <span className="offline">Offline — saving locally, will sync via API when it is back.</span>
        ) : (
          <span>Saved through the Portion API.</span>
        )}
        <a className="sidebar-oss-link" href="/for-open-source">
          Portion for Open Source — 6 months of free Pro for contributors
        </a>
      </div>
    </aside>
  );
}
