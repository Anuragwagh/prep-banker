import type { Metadata } from 'next';
import { generateBlogMetadata } from './metadata';

interface BlogLayoutProps {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}

export async function generateMetadata({ params }: BlogLayoutProps): Promise<Metadata> {
  const { slug } = await params;
  return generateBlogMetadata(slug);
}

export default function BlogSlugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
