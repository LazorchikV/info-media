import type { Metadata } from 'next';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Євген Інфо Медіа',
  description: 'Український новинний портал з англійською версією, читацькими повідомленнями та редакційною публікацією.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk">
      <body>
        <Navbar />
        <main>{children}</main>
        <div className="container">
          <Footer />
        </div>
      </body>
    </html>
  );
}
