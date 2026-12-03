import { BLOCK_LABELS, type BlockType } from '@/lib/types';

const ORDER: BlockType[] = [
  'paragraph',
  'h1',
  'h2',
  'h3',
  'bullet',
  'numbered',
  'todo',
  'quote',
  'divider',
];

interface SlashMenuProps {
  query: string;
  top: number;
  onSelect: (type: BlockType) => void;
  onClose: () => void;
}

export default function SlashMenu({ query, top, onSelect, onClose }: SlashMenuProps) {
  const q = query.trim().toLowerCase();
  const items = ORDER.filter((t) => !q || BLOCK_LABELS[t].toLowerCase().includes(q));
  if (items.length === 0) return null;

  return (
    <div className="slash-menu" style={{ top }} role="menu" aria-label="Block types">
      <div className="menu-title">Turn into… (Esc to close)</div>
      {items.map((type) => (
        <button
          key={type}
          className="slash-item"
          role="menuitem"
          onMouseDown={(e) => {
            e.preventDefault();
            onSelect(type);
          }}
        >
          {BLOCK_LABELS[type]}
          <small>{type === 'divider' ? '—' : type}</small>
        </button>
      ))}
      <button className="slash-item" onMouseDown={(e) => { e.preventDefault(); onClose(); }}>
        Cancel
      </button>
    </div>
  );
}
