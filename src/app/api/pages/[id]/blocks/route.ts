import { NextResponse } from 'next/server';
import { addBlock, getPage } from '@/lib/server-store';
import type { BlockType } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const page = await getPage(id);
  if (!page) return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  return NextResponse.json(page.blocks);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as {
    type?: unknown;
    content?: unknown;
    checked?: unknown;
  };
  const block = await addBlock(id, {
    type: typeof body.type === 'string' ? (body.type as BlockType) : undefined,
    content: typeof body.content === 'string' ? body.content : undefined,
    checked: typeof body.checked === 'boolean' ? body.checked : undefined,
  });
  if (!block) return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  return NextResponse.json(block, { status: 201 });
}
