import type { Metadata } from 'next';
import ApplicationForm from '@/components/ApplicationForm';

export const metadata: Metadata = {
  title: 'Portion for Open Source — 6 months of free Portion Pro',
  description:
    'Portion Pro is free for 6 months for open-source contributors. If you maintain, build, or keep important open-source projects going, apply here.',
};

const CATEGORIES = [
  {
    title: 'Maintainers & library authors',
    body: 'You look after a library or tool that other projects rely on. It qualifies if it has 500 or more repositories depending on it, 100 or more packages depending on it, or 200,000 or more downloads a month.',
  },
  {
    title: 'Core contributors',
    body: 'You are a listed committer or maintainer on a large, widely used project — for example CPython, Rust, the Node.js Technical Steering Committee, Apache projects, CNCF projects, Kubernetes, the Linux kernel, Django, or Rails.',
  },
  {
    title: 'Active contributors',
    body: 'You have had 100 or more pull requests merged in the last 12 months, in repositories you do not own.',
  },
  {
    title: 'Community builders',
    body: 'Your project has welcomed 20 or more different outside contributors whose pull requests were merged in the last 12 months.',
  },
  {
    title: 'Critical infrastructure',
    body: 'You work on a project that scores 0.4 or higher on the OpenSSF criticality scale — the shared plumbing a lot of other software quietly depends on.',
  },
];

const STEPS = [
  {
    title: '1. Apply',
    body: 'Send us your name, email, and a link to the repository your work is about, plus the category that fits you best. It takes about two minutes.',
  },
  {
    title: '2. We review it',
    body: 'A real person checks your contribution — not just a number. We will email you within a few days to let you know the outcome.',
  },
  {
    title: '3. Use Portion Pro, free',
    body: 'If you qualify, you get 6 months of Portion Pro at no cost, starting on the day we approve you. We will email you before the free period ends, so you can choose to move to a paid plan or go back to the free plan — nothing renews without you saying so.',
  },
];

export default function ForOpenSource() {
  return (
    <main className="oss-page">
      <section className="oss-hero">
        <p className="oss-kicker">Portion for Open Source</p>
        <h1>Open source keeps going because people like you keep showing up.</h1>
        <p className="oss-lede">
          Portion is built on open tools and open ideas, and we want to give
          something back to the people who do that work. If you contribute to
          open source, you can get <strong>6 months of Portion Pro free</strong> —
          the full notes and pages app, with no card required to apply.
        </p>
        <a className="oss-cta" href="#apply">Apply now</a>
        <p className="oss-note">Free for 6 months · No payment details to apply</p>
      </section>

      <section className="oss-section">
        <h2>Who should apply</h2>
        <p>
          You do not need to be famous, and you do not need to work on one
          giant project. If any of these sound like you, we would like to hear
          from you.
        </p>
        <div className="oss-cards">
          {CATEGORIES.map((c) => (
            <article key={c.title} className="oss-card">
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </article>
          ))}
        </div>
        <aside className="oss-aside">
          <h3>Don&apos;t quite fit? Apply anyway.</h3>
          <p>
            These are guidelines, not a locked door. If your work matters to
            the ecosystem but does not line up neatly with one of the boxes
            above, tell us about it in the form below — we read every
            application, and borderline cases are exactly why a person reviews
            them.
          </p>
        </aside>
      </section>

      <section className="oss-section">
        <h2>How it works</h2>
        <div className="oss-steps">
          {STEPS.map((s) => (
            <article key={s.title} className="oss-step">
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="oss-section" id="apply">
        <h2>Apply for free Portion Pro</h2>
        <p>
          Tell us who you are and where your work lives. We will only use
          these details to review your application.
        </p>
        <ApplicationForm />
      </section>

      <footer className="oss-footer">
        <a href="/">← Back to Portion</a>
      </footer>
    </main>
  );
}
