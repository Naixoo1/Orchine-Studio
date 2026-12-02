import type { Metadata } from 'next';
import './globals.css';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { EcoPassportModal } from '@/components/passport/EcoPassportModal';
import { OrchelliaPet } from '@/components/orchellia/OrchelliaPet';

export const metadata: Metadata = {
  title: 'Orchiné Studio — Imprinted by Nature',
  description:
    'Botanical eco-print scarves by Orchiné Studio. Interactive 3D textile showcase, natural pigment formulations, and guided atelier tour.',
  keywords: ['botanical eco-print', 'scarf', 'natural dye', 'Orchiné Studio'],
  openGraph: {
    title: 'Orchiné Studio — Imprinted by Nature',
    description: 'Botanical eco-print scarves and interactive 3D showcase.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-dvh bg-[#121214] text-[#F5F3EF] font-sans antialiased selection:bg-[#E6DFD3] selection:text-[#121214] overflow-x-hidden">
        <SmoothScrollProvider>
          {children}
          <EcoPassportModal />
          <OrchelliaPet />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
