import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Portion — Notes & Pages',
  description: 'Portion is an original Notion-inspired block-editor app, built from public findings from reverse-engineering notion.com.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
