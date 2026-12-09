import type { Metadata } from 'next';
import { getBlogDetailBySlug, SITE_URL } from '@/lib/data/blogs/adapter';

const getImageUrl = (url?: string): string => {
  if (!url) return `${SITE_URL}/og-image.png`;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SITE_URL}${url.startsWith('/') ? url : `/${url}`}`;
};

export async function generateBlogMetadata(slug: string): Promise<Metadata> {
  const blog = getBlogDetailBySlug(slug);

  if (!blog) {
    return {
      title: 'Blog Not Found | PrepBanker',
      description: 'The requested blog post could not be found.',
      robots: 'noindex, nofollow',
    };
  }

  const title = blog.meta_title || blog.title;
  const description =
    blog.meta_description || blog.excerpt || 'Read our latest banking exam article on PrepBanker.';
  const keywords = blog.meta_keywords ?? [];
  const ogImage = getImageUrl(blog.og_image_url || blog.featured_image_url);
  const authorName = blog.authors?.name || 'PrepBanker Team';
  const tags =
    blog.blog_tag_relations
      ?.map((relation) => relation.blog_tags?.name)
      .filter(Boolean) || [];

  return {
    title: { absolute: `${title} | PrepBanker` },
    description,
    keywords,
    authors: [{ name: authorName }],
    creator: 'PrepBanker',
    publisher: 'PrepBanker',
    alternates: {
      canonical: `${SITE_URL}/blog/${blog.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/blog/${blog.slug}`,
      siteName: 'PrepBanker',
      locale: 'en_IN',
      type: 'article',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: blog.thumbnail_alt || blog.title,
        },
      ],
      publishedTime: blog.published_at,
      modifiedTime: blog.updated_at,
      authors: [authorName],
      tags,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
      creator: '@prepbanker',
      site: '@prepbanker',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        noimageindex: false,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    other: {
      'article:author': authorName,
      'article:published_time': blog.published_at,
      'article:modified_time': blog.updated_at,
      'article:section': blog.blog_categories?.name || 'Blog',
      'article:tag': tags.join(','),
    },
  };
}
