export type BlockType =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bullet'
  | 'numbered'
  | 'todo'
  | 'quote'
  | 'divider';

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
}

export interface PageDoc {
  id: string;
  title: string;
  blocks: Block[];
  createdAt: number;
  updatedAt: number;
}

export const BLOCK_LABELS: Record<BlockType, string> = {
  paragraph: 'Text',
  h1: 'Heading 1',
  h2: 'Heading 2',
  h3: 'Heading 3',
  bullet: 'Bulleted list',
  numbered: 'Numbered list',
  todo: 'To-do',
  quote: 'Quote',
  divider: 'Divider',
};

export const BLOCK_HINTS: Record<BlockType, string> = {
  paragraph: "Type '/' for blocks",
  h1: 'Heading 1',
  h2: 'Heading 2',
  h3: 'Heading 3',
  bullet: 'List item',
  numbered: 'List item',
  todo: 'To-do',
  quote: 'Quote',
  divider: '',
};

export type ApplicationCategory =
  | 'maintainer'
  | 'core-contributor'
  | 'active-contributor'
  | 'community-builder'
  | 'critical-infrastructure'
  | 'other';

export const APPLICATION_CATEGORIES: Record<ApplicationCategory, string> = {
  maintainer: 'Maintainer / library author',
  'core-contributor': 'Core contributor',
  'active-contributor': 'Active contributor',
  'community-builder': 'Community builder',
  'critical-infrastructure': 'Critical infrastructure',
  other: 'Something else',
};

export interface Application {
  id: string;
  name: string;
  email: string;
  repoUrl: string;
  category: ApplicationCategory;
  message: string;
  createdAt: number;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function newBlock(type: BlockType = 'paragraph', content = ''): Block {
  return { id: uid(), type, content, checked: type === 'todo' ? false : undefined };
}

export function newPage(title = 'Untitled'): PageDoc {
  const now = Date.now();
  return {
    id: uid(),
    title,
    blocks: [newBlock('paragraph', '')],
    createdAt: now,
    updatedAt: now,
  };
}
