import type { Metadata } from 'next';
import { Navbar } from '../components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Новинний MVP',
  description: 'MVP новинного сайту на Next.js + NestJS',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk">
      <body>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
