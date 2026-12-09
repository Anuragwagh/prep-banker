import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Clock, ArrowLeft } from 'lucide-react';
import {
  getAllAuthorProfiles,
  getAuthorProfileBySlug,
  SITE_URL,
} from '@/lib/data/blogs/adapter';

export const revalidate = 86400;

interface AuthorPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllAuthorProfiles().map((author) => ({ slug: author.slug }));
}

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthorProfileBySlug(slug);

  if (!author) {
    return {
      title: 'Author Not Found | PrepBanker',
      description: 'The author you are looking for could not be found.',
    };
  }

  return {
    title: { absolute: `${author.name} - Author | PrepBanker Blog` },
    description: `${author.bio} Published ${author.totalBlogs} articles on PrepBanker. Expert in ${
      author.expertise.join(', ') || 'banking exam preparation'
    }.`,
    keywords: [author.name, 'author', 'blog', 'PrepBanker', ...author.expertise],
    alternates: {
      canonical: `${SITE_URL}/blog/author/${slug}`,
    },
    openGraph: {
      title: `${author.name} - PrepBanker Author`,
      description: author.bio,
      type: 'profile',
      url: `${SITE_URL}/blog/author/${slug}`,
      siteName: 'PrepBanker',
      images: author.avatar_url
        ? [{ url: `${SITE_URL}${author.avatar_url}`, alt: author.name }]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${author.name} - PrepBanker Author`,
      description: author.bio,
      images: author.avatar_url ? [`${SITE_URL}${author.avatar_url}`] : [],
    },
  };
}

export default async function BlogAuthorPage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const author = getAuthorProfileBySlug(slug);

  if (!author) {
    notFound();
  }

  const initials = author.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2);

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0D1B3E] to-[#1B6EB5] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors no-underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Blog
            </Link>
          </div>

          <div className="flex flex-col md:flex-row items-start gap-8">
            {/* Author Avatar */}
            <div className="flex-shrink-0">
              <div className="w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-white/20 shadow-lg">
                {author.avatar_url ? (
                  <Image
                    src={author.avatar_url}
                    alt={author.name}
                    width={144}
                    height={144}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
                    <span className="text-3xl md:text-4xl font-bold text-white">
                      {initials}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Author Info */}
            <div className="flex-1">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 text-amber-300 mb-3">
                {author.role === 'reviewer' ? 'Subject Matter Expert' : 'Verified Author'}
              </span>
              <h1 className="text-3xl md:text-5xl font-bold mb-2 text-white">
                {author.name}
              </h1>
              <p className="text-sm md:text-base font-medium text-blue-100 mb-4">
                {author.jobTitle}
              </p>

              {/* Social Links */}
              {author.linkedin_url && (
                <div className="flex gap-3 mb-5">
                  <a
                    href={author.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${author.name} on LinkedIn`}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors text-white"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </a>
                </div>
              )}

              <p className="text-base md:text-lg text-blue-50/90 mb-5 leading-relaxed max-w-3xl">
                {author.bio}
              </p>

              {author.expertise.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {author.expertise.map((topic) => (
                    <span
                      key={topic}
                      className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-white"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Blog Posts Section */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                Articles by {author.name} ({author.totalBlogs})
              </h2>
              <p className="text-base sm:text-lg text-gray-600">
                Explore banking exam guides and insights shared by {author.name}
              </p>
            </div>
            <Link
              href={`/authors/${author.slug}`}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 no-underline"
            >
              View full educator profile →
            </Link>
          </div>

          {author.blogs.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-xs">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Blog Articles Yet
              </h3>
              <p className="text-gray-600 max-w-md mx-auto">
                {author.name} contributes to our exam guides and SME reviews. Check out their{' '}
                <Link href={`/authors/${author.slug}`} className="text-blue-600 underline">
                  full profile
                </Link>{' '}
                for reviewed guides.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {author.blogs.map((blog) => (
                <article
                  key={blog.id}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
                >
                  <div className="relative">
                    {blog.featured_image_url ? (
                      <div className="h-48 overflow-hidden bg-gray-100">
                        <Image
                          src={blog.featured_image_url}
                          alt={blog.title}
                          width={400}
                          height={200}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="h-48 bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                        <span className="text-4xl font-bold text-blue-600">PB</span>
                      </div>
                    )}

                    {blog.category_name && (
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-gray-900 shadow-sm">
                          {blog.category_name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-2 hover:text-blue-600 transition-colors mb-3">
                      <Link href={`/blog/${blog.slug}`} className="no-underline text-inherit">
                        {blog.title}
                      </Link>
                    </h3>

                    <p className="text-gray-600 line-clamp-3 mb-4 text-sm flex-1">
                      {blog.excerpt}
                    </p>

                    <div className="flex items-center text-sm text-gray-500 pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-4">
                        {blog.published_at && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {new Date(blog.published_at).toLocaleDateString('en-IN', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{blog.reading_time ?? 5} min read</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
