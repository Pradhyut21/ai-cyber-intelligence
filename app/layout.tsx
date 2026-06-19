import type { Metadata } from 'next';
import { Inter, Noto_Sans_Kannada } from 'next/font/google';
import { RbacWrapper } from '@/components/layout/RbacWrapper';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ['kannada'],
  variable: '--font-noto-kannada',
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ANVESHA (ಅನ್ವೇಷಣೆ) — KSP Crime Analytics Platform',
  description: 'Bilingual Conversational AI Crime Analytics Platform for the Karnataka State Police (KSP) Datathon 2026.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoKannada.variable} h-full antialiased`}>
      <body className="h-full bg-neutral-50 text-neutral-900 font-sans">
        <Toaster 
          toastOptions={{
            style: {
              background: '#1A1A1A',
              color: '#FFFFFF',
              borderLeft: '4px solid #C8102E',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 'bold',
            }
          }}
        />
        <RbacWrapper>{children}</RbacWrapper>
      </body>
    </html>
  );
}
