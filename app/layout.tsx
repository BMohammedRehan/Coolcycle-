import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CoolCycle',
  description: 'Buy. Service. Resell. Powered by AI & Real Expertise.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
