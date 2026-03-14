'use client';

import React from 'react';
import { Inter, Playfair_Display } from 'next/font/google';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import { TermsDialog } from '@/components/TermsDialog';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ne" className={`${inter.variable} ${playfair.variable}`}>
      <body suppressHydrationWarning className="bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 min-h-screen font-sans">
        <ErrorBoundary>
          <FirebaseProvider>
            <TermsDialog />
            {children}
          </FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
