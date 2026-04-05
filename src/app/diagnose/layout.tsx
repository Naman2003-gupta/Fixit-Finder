// src/app/diagnose/layout.tsx
// This layout REPLACES the root layout for the /diagnose route.
// It intentionally omits Navbar and Footer so the chatbot fills 100vh cleanly.

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Diagnosis — FixItFinder',
  description: 'Chat with our AI to diagnose and fix your device',
};

export default function DiagnoseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ height: '100vh', width: '100vw', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: 'linear-gradient(160deg,#0a0a1a 0%,#0d0d2b 50%,#0a1628 100%)' }}>
      {children}
    </div>
  );
}

