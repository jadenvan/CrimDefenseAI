import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/layout/Sidebar';
import { ModeIndicator } from '@/components/layout/ModeIndicator';
import { ModeProvider } from '@/lib/mode-context';
import { SessionProvider } from '@/components/providers/SessionProvider';
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CrimDefense AI',
  description: 'Criminal defense AI workspace for discovery management and motion drafting',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          <ModeProvider>
            <div className="flex h-screen overflow-hidden">
              <Sidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <ModeIndicator />
                <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
                  {children}
                </main>
              </div>
            </div>
            <Toaster />
          </ModeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
