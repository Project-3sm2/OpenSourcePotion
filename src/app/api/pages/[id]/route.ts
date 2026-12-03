import { NextResponse } from 'next/server';
import { deletePage, getPage, updatePage } from '@/lib/server-store';
import type { Block } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const page = await getPage(id);
  if (!page) return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  return NextResponse.json(page);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as {
    title?: unknown;
    blocks?: unknown;
  };
  const patch: { title?: string; blocks?: Block[] } = {};
  if (typeof body.title === 'string') patch.title = body.title;
  if (Array.isArray(body.blocks)) patch.blocks = body.blocks as Block[];
  const page = await updatePage(id, patch);
  if (!page) return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  return NextResponse.json(page);
}

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return PATCH(req, ctx);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = await deletePage(id);
  if (!ok) return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
