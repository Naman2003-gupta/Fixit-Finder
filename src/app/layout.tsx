'use client';

import { usePathname } from 'next/navigation';
import { SessionProvider } from 'next-auth/react';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';

const FULLSCREEN_ROUTES = ['/diagnose'];
const NO_FOOTER_ROUTES = ['/auth/login', '/auth/signup'];

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme } = useTheme();
  
  const isFullscreen = FULLSCREEN_ROUTES.some(route => pathname.startsWith(route));
  const hideFooter = NO_FOOTER_ROUTES.some(route => pathname === route);

  if (isFullscreen) {
    return (
      <html lang="en">
        <body style={{ margin: 0, padding: 0, background: '#0a0a1a' }}>
          {children}
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: theme === 'dark' ? '#0a0a1a' : '#f5f5f5' }}>
        <Navbar />
        <main>{children}</main>
        {!hideFooter && <Footer />}
      </body>
    </html>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <LayoutContent>{children}</LayoutContent>
      </ThemeProvider>
    </SessionProvider>
  );
}