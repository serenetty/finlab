import React from 'react';
import type { Metadata } from 'next';
import { twMerge } from 'tailwind-merge';
import {Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { getCurrentUser } from '@/app/(auth)/_lib/currentUser';
import { SessionProvider } from '@/providers/session-provider';
import { SessionData } from '@/types/client/session';
import { QueryProvider } from '@/providers/query-provider';
import { SheetProvider } from '@/providers/sheet-provider';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/providers/theme-provider';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'Finlab',
  description: 'A modern finance app for managing your personal finances'
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const fullUser = await getCurrentUser({ withFullUser: true });

  const sessionData: SessionData = {
    user: fullUser,
    loading: false,
  };
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={twMerge(plusJakartaSans.variable, 'antialiased')}>
        <ThemeProvider>
          <QueryProvider>
            <SessionProvider value={sessionData}>
              <SheetProvider />
              <Toaster />
              {children}
            </SessionProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
