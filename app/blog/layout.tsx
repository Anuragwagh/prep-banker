import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: {
    default: 'Banking Exam Blog | PrepBanker',
    template: '%s | PrepBanker',
  },
  description:
    'Expert strategies, comprehensive guides, current affairs, and insider tips for SBI PO & IBPS PO from top banking educators.',
  alternates: {
    canonical: 'https://prepbanker.com/blog',
  },
  openGraph: {
    title: 'Banking Exam Blog | PrepBanker',
    description:
      'Expert strategies, comprehensive guides, current affairs, and insider tips for SBI PO & IBPS PO from top banking educators.',
    url: 'https://prepbanker.com/blog',
    siteName: 'PrepBanker',
    type: 'website',
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
