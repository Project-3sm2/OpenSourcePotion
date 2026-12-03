'use client';

import { useState } from 'react';
import { APPLICATION_CATEGORIES, type ApplicationCategory } from '@/lib/types';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; message: string } | { kind: 'done' };

export default function ApplicationForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [category, setCategory] = useState<ApplicationCategory>('maintainer');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, repoUrl, category, message }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus({ kind: 'error', message: body.error ?? 'Something went wrong. Please try again.' });
        return;
      }
      setStatus({ kind: 'done' });
    } catch {
      setStatus({ kind: 'error', message: 'Could not reach the server. Please try again.' });
    }
  }

  if (status.kind === 'done') {
    return (
      <div className="oss-success" role="status">
        <h3>Thanks — your application is in.</h3>
        <p>
          We will review it and email you at <strong>{email}</strong> within a few
          days. If your work qualifies, your 6 months of free Portion Pro will
          start from the day we approve you.
        </p>
      </div>
    );
  }

  return (
    <form className="oss-form" onSubmit={handleSubmit}>
      <label>
        Your name
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} placeholder="Ada Lovelace" autoComplete="name" />
      </label>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="ada@example.org" autoComplete="email" />
      </label>
      <label>
        GitHub repository URL
        <input type="url" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} required placeholder="https://github.com/owner/repo" inputMode="url" />
        <small>Link the project your contribution is about.</small>
      </label>
      <label>
        How do you contribute?
        <select value={category} onChange={(e) => setCategory(e.target.value as ApplicationCategory)}>
          {(Object.entries(APPLICATION_CATEGORIES) as [ApplicationCategory, string][]).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        Tell us about your work <span className="optional">(optional)</span>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} rows={4} placeholder="What do you maintain or contribute to, and how do you use it?" />
      </label>
      {status.kind === 'error' && <p className="oss-error" role="alert">{status.message}</p>}
      <button type="submit" className="oss-cta" disabled={status.kind === 'sending'}>
        {status.kind === 'sending' ? 'Sending…' : 'Apply for free Portion Pro'}
      </button>
      <p className="oss-fineprint">We only use these details to review your application. No spam, no sharing.</p>
    </form>
  );
}
