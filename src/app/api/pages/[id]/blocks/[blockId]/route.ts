import { NextResponse } from 'next/server';
import { deleteBlock, updateBlock } from '@/lib/server-store';
import type { BlockType } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; blockId: string }> },
) {
  const { id, blockId } = await params;
  const body = (await req.json().catch(() => ({}))) as {
    type?: unknown;
    content?: unknown;
    checked?: unknown;
  };
  const block = await updateBlock(id, blockId, {
    type: typeof body.type === 'string' ? (body.type as BlockType) : undefined,
    content: typeof body.content === 'string' ? body.content : undefined,
    checked: typeof body.checked === 'boolean' ? body.checked : undefined,
  });
  if (!block) return NextResponse.json({ error: 'Page or block not found' }, { status: 404 });
  return NextResponse.json(block);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; blockId: string }> },
) {
  const { id, blockId } = await params;
  const ok = await deleteBlock(id, blockId);
  if (!ok) return NextResponse.json({ error: 'Page or block not found' }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
