import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Organization Knowledge Graph',
  description: 'Visualize and explore relationships between people, projects, documents, and systems',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
