import type {Metadata} from 'next';
import { Inter, JetBrains_Mono, Cormorant_Garamond } from 'next/font/google';
import './globals.css'; // Global styles
import { AuthProvider } from '@/components/auth-provider';
import { PipelineProvider } from '@/components/pipeline-provider';
import { SessionProvider } from '@/components/session-provider';
import { Sidebar } from '@/components/sidebar';
import { Clippy } from '@/components/clippy';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: 'Learning Engine v40',
  description: 'Prompt Engineering Infrastructure and Multi-LLM Pipeline Orchestrator',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} ${cormorant.variable}`}>
      <body className="bg-[#0a0d12] text-[#e2e8f0] font-sans min-h-screen flex" suppressHydrationWarning>
        <AuthProvider>
          <SessionProvider>
            <PipelineProvider>
              <Sidebar />
              <main className="flex-1 overflow-y-auto">
                {children}
              </main>
              <Clippy />
            </PipelineProvider>
          </SessionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
