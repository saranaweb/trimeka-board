import { Inter, Source_Serif_4 } from 'next/font/google';
import './globals.css';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans-loaded', display: 'swap' });
const serif = Source_Serif_4({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-serif-loaded', display: 'swap' });

export const metadata = {
  title: 'Trimeka Board',
  description: 'Papan publik Trimeka.',
};
export const viewport = { themeColor: '#f0eee6' };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
