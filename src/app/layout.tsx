import type { Metadata } from 'next';
import { Outfit, Syne, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Navigation } from '@/components/navigation';
import { AudioPlayer } from '@/components/audio-player';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['700', '800'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  weight: ['400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Podcast Assist - Your AI-Powered Podcast Companion',
  description: 'Discover, listen, and interact with podcasts like never before',
  manifest: '/manifest.json',
  themeColor: '#7C3AED',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${syne.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased">
        {/* Background gradient effect */}
        <div className="fixed inset-0 bg-gradient-radial pointer-events-none -z-10" />

        {/* Main content */}
        <main className="min-h-screen pb-40 md:pb-6 md:ml-64">
          {children}
        </main>

        {/* Navigation - Always visible */}
        <Navigation />

        {/* Audio Player - Appears when playing */}
        <AudioPlayer />
      </body>
    </html>
  );
}
