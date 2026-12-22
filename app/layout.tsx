import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Prospect Studio — LinkedIn Growth Assistant',
  description:
    'Manual-first LinkedIn audience strategy, post drafting, personalized outreach, and prospect tracking workspace.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
