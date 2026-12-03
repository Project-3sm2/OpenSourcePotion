'use client';

import { useEffect, useRef, useState } from 'react';
import { newBlock, type Block, type BlockType, type PageDoc } from '@/lib/types';
import BlockRow from './BlockRow';
import SlashMenu from './SlashMenu';

interface EditorProps {
  page: PageDoc;
  onTitleChange: (title: string) => void;
  onBlocksChange: (blocks: Block[]) => void;
}

export default function Editor({ page, onTitleChange, onBlocksChange }: EditorProps) {
  const refs = useRef(new Map<string, HTMLDivElement>());
  const [slash, setSlash] = useState<{ blockId: string; query: string; top: number } | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);

  useEffect(() => {
    if (!focusId) return;
    const el = refs.current.get(focusId);
    if (el) {
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    setFocusId(null);
  }, [focusId, page.blocks]);

  const registerRef = (id: string, el: HTMLDivElement | null) => {
    if (el) refs.current.set(id, el);
    else refs.current.delete(id);
  };

  const setBlocks = (blocks: Block[]) => onBlocksChange(blocks);

  const handleTextChange = (id: string, text: string) => {
    setBlocks(page.blocks.map((b) => (b.id === id ? { ...b, content: text } : b)));
    if (text.startsWith('/')) {
      const el = refs.current.get(id);
      const top = el ? el.offsetTop + el.offsetHeight + 8 : 120;
      setSlash({ blockId: id, query: text.slice(1), top });
    } else if (slash?.blockId === id) {
      setSlash(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, block: Block) => {
    const index = page.blocks.findIndex((b) => b.id === block.id);
    if (e.key === 'Escape') {
      setSlash(null);
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      setSlash(null);
      const next = newBlock('paragraph', '');
      const blocks = [...page.blocks];
      blocks.splice(index + 1, 0, next);
      setBlocks(blocks);
      setFocusId(next.id);
      return;
    }
    if (e.key === 'Backspace' && block.content === '' && page.blocks.length > 1) {
      e.preventDefault();
      setSlash(null);
      const blocks = page.blocks.filter((b) => b.id !== block.id);
      setBlocks(blocks);
      const prev = blocks[Math.max(0, index - 1)];
      if (prev) setFocusId(prev.id);
      return;
    }
    if (e.key === 'ArrowUp' && index > 0) {
      e.preventDefault();
      setFocusId(page.blocks[index - 1].id);
      return;
    }
    if (e.key === 'ArrowDown' && index < page.blocks.length - 1) {
      e.preventDefault();
      setFocusId(page.blocks[index + 1].id);
    }
  };

  const selectSlash = (type: BlockType) => {
    if (!slash) return;
    const { blockId } = slash;
    setBlocks(
      page.blocks.map((b) => (b.id === blockId ? { ...b, type, content: '' } : b)),
    );
    setSlash(null);
    setFocusId(blockId);
  };

  const toggleTodo = (id: string) => {
    setBlocks(page.blocks.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b)));
  };

  // Numbered-list counters, reset whenever a non-numbered block appears.
  let counter = 0;
  const numbers = new Map<string, number>();
  for (const b of page.blocks) {
    if (b.type === 'numbered') {
      counter += 1;
      numbers.set(b.id, counter);
    } else {
      counter = 0;
    }
  }

  return (
    <div className="editor">
      <input
        className="page-title"
        value={page.title}
        placeholder="Untitled"
        onChange={(e) => onTitleChange(e.target.value)}
        aria-label="Page title"
      />
      {page.blocks.map((block) => (
        <BlockRow
          key={block.id}
          block={block}
          number={numbers.get(block.id)}
          onTextChange={handleTextChange}
          onKeyDown={handleKeyDown}
          onToggleTodo={toggleTodo}
          onFocus={() => {
            if (slash?.blockId !== block.id) setSlash(null);
          }}
          registerRef={registerRef}
        />
      ))}
      {slash && (
        <SlashMenu
          query={slash.query}
          top={slash.top}
          onSelect={selectSlash}
          onClose={() => setSlash(null)}
        />
      )}
    </div>
  );
}
