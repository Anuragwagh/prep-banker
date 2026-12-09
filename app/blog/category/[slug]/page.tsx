import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogListClient from '../../BlogListClient';
import {
  getAllBlogPosts,
  getBlogCategories,
  getCategoryBySlug,
  SITE_URL,
} from '@/lib/data/blogs/adapter';

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getBlogCategories().map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  const name = category?.name ?? slug.replace(/-/g, ' ');
  const title = `${name} — Articles & Guides | PrepBanker`;
  const description =
    category?.description ||
    `Read the latest ${name} articles, banking exam guides, and preparation strategies on the PrepBanker blog.`;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `${SITE_URL}/blog/category/${slug}`,
      languages: {
        'en-IN': `${SITE_URL}/blog/category/${slug}`,
        'x-default': `${SITE_URL}/blog/category/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/blog/category/${slug}`,
      siteName: 'PrepBanker',
      locale: 'en_IN',
      type: 'website',
    },
  };
}

export default async function BlogCategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const blogs = getAllBlogPosts();
  const categories = getBlogCategories();

  return (
    <BlogListClient
      initialBlogs={blogs}
      initialCategories={categories}
      initialCategorySlug={slug}
      pageTitle={`${category.name} Articles`}
      pageSubtitle={
        category.description ||
        `Expert ${category.name} articles and strategies for banking exam aspirants`
      }
    />
  );
}
