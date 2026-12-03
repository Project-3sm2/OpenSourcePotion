import { NextResponse } from 'next/server';
import { createApplication, listApplications } from '@/lib/server-store';
import { APPLICATION_CATEGORIES, type ApplicationCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isGitHubRepoUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.hostname !== 'github.com') return false;
    // Expect /owner/repo (allow a trailing slash, nothing deeper).
    const parts = url.pathname.split('/').filter(Boolean);
    return parts.length === 2;
  } catch {
    return false;
  }
}

function validate(body: unknown): { error?: string; data?: {
  name: string;
  email: string;
  repoUrl: string;
  category: ApplicationCategory;
  message: string;
} } {
  if (!body || typeof body !== 'object') return { error: 'Request body must be JSON.' };
  const b = body as Record<string, unknown>;

  const name = typeof b.name === 'string' ? b.name.trim() : '';
  if (!name) return { error: 'Name is required.' };
  if (name.length > 100) return { error: 'Name must be 100 characters or fewer.' };

  const email = typeof b.email === 'string' ? b.email.trim() : '';
  if (!email) return { error: 'Email is required.' };
  if (!EMAIL_RE.test(email)) return { error: 'Enter a valid email address.' };

  const repoUrl = typeof b.repoUrl === 'string' ? b.repoUrl.trim() : '';
  if (!repoUrl) return { error: 'GitHub repository URL is required.' };
  if (!isGitHubRepoUrl(repoUrl)) {
    return { error: 'Enter a GitHub repository URL like https://github.com/owner/repo.' };
  }

  const category = b.category;
  if (typeof category !== 'string' || !(category in APPLICATION_CATEGORIES)) {
    return { error: 'Choose a category that best describes your contribution.' };
  }

  const message = typeof b.message === 'string' ? b.message.trim() : '';
  if (message.length > 1000) return { error: 'Message must be 1000 characters or fewer.' };

  return {
    data: {
      name,
      email,
      repoUrl,
      category: category as ApplicationCategory,
      message,
    },
  };
}

export async function GET() {
  return NextResponse.json(await listApplications());
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { error, data } = validate(body);
  if (error || !data) {
    return NextResponse.json({ error: error ?? 'Invalid request.' }, { status: 400 });
  }
  const application = await createApplication(data);
  return NextResponse.json(application, { status: 201 });
}
