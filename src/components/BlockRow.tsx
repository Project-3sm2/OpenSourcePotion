import { useEffect, useRef } from 'react';
import { BLOCK_HINTS, type Block } from '@/lib/types';

interface BlockRowProps {
  block: Block;
  number?: number;
  onTextChange: (id: string, text: string) => void;
  onKeyDown: (e: React.KeyboardEvent, block: Block) => void;
  onToggleTodo: (id: string) => void;
  onFocus: (id: string) => void;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
}

export default function BlockRow({
  block,
  number,
  onTextChange,
  onKeyDown,
  onToggleTodo,
  onFocus,
  registerRef,
}: BlockRowProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Keep the editable element in sync when the parent changes the text
  // (e.g. clearing a "/" command), without moving the caret on keystrokes.
  useEffect(() => {
    const el = ref.current;
    if (el && el.textContent !== block.content) el.textContent = block.content;
  }, [block.content]);

  if (block.type === 'divider') {
    return (
      <div
        className="block block-divider"
        tabIndex={0}
        onKeyDown={(e) => onKeyDown(e, block)}
        onFocus={() => onFocus(block.id)}
      >
        <hr />
      </div>
    );
  }

  const marker =
    block.type === 'bullet'
      ? '•'
      : block.type === 'numbered'
        ? `${number ?? 1}.`
        : '';

  return (
    <div className={`block block-${block.type}`}>
      {block.type === 'todo' ? (
        <input
          className="todo-box"
          type="checkbox"
          checked={!!block.checked}
          onChange={() => onToggleTodo(block.id)}
          aria-label="Toggle to-do"
        />
      ) : marker ? (
        <span className="marker">{marker}</span>
      ) : null}
      <div
        ref={(el) => {
          ref.current = el;
          registerRef(block.id, el);
        }}
        className={`block-content ${block.checked ? 'checked' : ''}`}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={BLOCK_HINTS[block.type]}
        onInput={(e) => onTextChange(block.id, e.currentTarget.textContent ?? '')}
        onKeyDown={(e) => onKeyDown(e, block)}
        onFocus={() => onFocus(block.id)}
      >
        {block.content}
      </div>
    </div>
  );
}
