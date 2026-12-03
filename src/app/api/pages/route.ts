import { NextResponse } from 'next/server';
import { createPage, listPages } from '@/lib/server-store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json(await listPages());
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { title?: unknown };
  const title = typeof body.title === 'string' ? body.title : undefined;
  const page = await createPage(title);
  return NextResponse.json(page, { status: 201 });
}
