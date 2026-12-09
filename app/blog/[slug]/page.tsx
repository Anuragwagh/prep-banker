import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Clock, User, ChevronRight, Check } from 'lucide-react';
import {
  BlogHeaderControls,
  BlogMobileTOC,
  BlogAIButtons,
  BlogFooterShare,
  TOCNav,
  type TOCTreeNode,
} from './BlogInteractions';
import { BlogFloatingCTA } from './BlogFloatingCTA';
import { generateBlogMetadata } from './metadata';
import {
  getAllBlogPosts,
  getBlogDetailBySlug,
  getRelatedBlogPosts,
  SITE_URL,
} from '@/lib/data/blogs/adapter';

export const revalidate = 86400;

export async function generateStaticParams() {
  return getAllBlogPosts().map((blog) => ({ slug: blog.slug }));
}

const getImageUrl = (imageUrl: string | null | undefined): string | null => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  if (imageUrl.startsWith('/')) return imageUrl;
  return `/images/${imageUrl}`;
};

const extractTOC = (content: string) => {
  const headingRegex = /<h([1-6])[^>]*>(.*?)<\/h\1>/gi;
  const toc: { id: string; text: string; level: number }[] = [];
  let match;
  let index = 0;
  while ((match = headingRegex.exec(content)) !== null) {
    const level = parseInt(match[1], 10);
    const text = match[2].replace(/<[^>]*>/g, '').trim();
    const id = `heading-${index}`;
    toc.push({
      id,
      text: text.length > 60 ? `${text.substring(0, 60)}...` : text,
      level,
    });
    index++;
  }
  return toc.length > 0 ? toc : [{ id: 'content-start', text: 'Article Content', level: 2 }];
};

const injectIDs = (content: string) => {
  let index = 0;
  return content.replace(
    /<h([1-6])([^>]*)>(.*?)<\/h\1>/gi,
    (match, level, attrs, text) => {
      const id = `heading-${index}`;
      index++;
      if (attrs.includes('id=')) return match;
      return `<h${level} id="${id}"${attrs} class="scroll-mt-24">${text}</h${level}>`;
    }
  );
};

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  return generateBlogMetadata(slug);
}

export default async function BlogDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const blog = getBlogDetailBySlug(slug);

  if (!blog) {
    notFound();
  }

  const processedContent = injectIDs(blog.content);
  const tocItems = extractTOC(processedContent);
  const relatedBlogs = getRelatedBlogPosts(blog.slug, 3);
  const currentUrl = `${SITE_URL}/blog/${blog.slug}`;
  const publishedDate = blog.published_at || blog.created_at;
  const hasUpdated =
    Boolean(blog.updated_at && publishedDate) &&
    new Date(blog.updated_at).getTime() > new Date(publishedDate).getTime() + 3600000;

  // Build hierarchical TOC tree for desktop sidebar
  const tocRoot: { item: (typeof tocItems)[0] | null; children: TOCTreeNode[] } = {
    item: null,
    children: [],
  };
  const tocStack: Array<{ item: (typeof tocItems)[0] | null; children: TOCTreeNode[] }> = [
    tocRoot,
  ];
  tocItems.forEach((item) => {
    while (
      tocStack.length > 1 &&
      tocStack[tocStack.length - 1].item &&
      tocStack[tocStack.length - 1].item!.level >= item.level
    ) {
      tocStack.pop();
    }
    const node: TOCTreeNode = { item, children: [] };
    tocStack[tocStack.length - 1].children.push(node);
    tocStack.push(node);
  });

  const featuredImageSrc = getImageUrl(blog.featured_image_url);

  return (
    <main suppressHydrationWarning className="min-h-screen bg-white">
      <BlogFloatingCTA />

      {/* Hero Banner */}
      <div
        className="w-full border-none"
        style={{
          background: 'linear-gradient(180deg, #eef5ff 0%, #f4f8fe 65%, #ffffff 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-4">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="hidden md:flex items-center space-x-1.5 text-xs text-gray-500 mb-4"
          >
            <Link href="/" className="hover:text-blue-600 transition-colors no-underline">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-gray-400" />
            <Link href="/blog" className="hover:text-blue-600 transition-colors no-underline">
              Blog
            </Link>
            <ChevronRight className="h-3 w-3 text-gray-400" />
            {blog.blog_categories?.name && blog.blog_categories?.slug && (
              <>
                <Link
                  href={`/blog/category/${blog.blog_categories.slug}`}
                  className="hover:text-blue-600 transition-colors no-underline"
                >
                  {blog.blog_categories.name}
                </Link>
                <ChevronRight className="h-3 w-3 text-gray-400" />
              </>
            )}
            <span
              className="text-gray-700 font-medium truncate max-w-[240px]"
              title={blog.title}
            >
              {blog.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-7 min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 leading-tight mb-4 sm:mb-6">
                {blog.title}
              </h1>

              {/* Row 1: Author, Reviewed By, Category & Controls */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-gray-700 font-medium mb-2.5">
                <div className="flex items-center space-x-2">
                  {blog.authors?.avatar_url ? (
                    <Image
                      src={blog.authors.avatar_url}
                      alt={blog.authors.name || 'Author'}
                      width={24}
                      height={24}
                      className="w-6 h-6 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="h-3 w-3 text-blue-600" />
                    </div>
                  )}
                  {blog.authors?.slug ? (
                    <Link
                      href={`/blog/author/${blog.authors.slug}`}
                      className="font-semibold text-gray-900 hover:text-blue-600 transition-colors no-underline"
                    >
                      {blog.authors.name || 'PrepBanker Team'}
                    </Link>
                  ) : (
                    <span className="font-semibold text-gray-900">
                      {blog.authors?.name || 'PrepBanker Team'}
                    </span>
                  )}
                </div>

                {/* E-E-A-T Reviewed By Section */}
                <div className="flex items-center space-x-1.5 bg-gray-100/60 px-2.5 py-1 rounded-md text-gray-700">
                  <div className="w-4 h-4 bg-black rounded-full flex items-center justify-center">
                    <Check className="h-2.5 w-2.5 text-white stroke-[3]" />
                  </div>
                  <span>
                    Reviewed by -{' '}
                    {blog.reviewer?.slug ? (
                      <Link
                        href={`/blog/author/${blog.reviewer.slug}`}
                        className="font-semibold text-gray-900 hover:text-blue-600 no-underline"
                      >
                        {blog.reviewer.name}
                      </Link>
                    ) : (
                      <span className="font-semibold text-gray-900">
                        {blog.reviewer?.name || 'PrepBanker Team'}
                      </span>
                    )}
                  </span>
                </div>

                {/* Category Badge */}
                {blog.blog_categories?.name && (
                  <div className="flex items-center space-x-1.5 bg-blue-50 px-2.5 py-1 rounded-md text-blue-700 font-medium">
                    <Link
                      href={`/blog/category/${blog.blog_categories.slug}`}
                      className="hover:underline no-underline"
                    >
                      {blog.blog_categories.name}
                    </Link>
                  </div>
                )}

                <div className="flex items-center ml-auto sm:ml-0">
                  <BlogHeaderControls
                    content={blog.content}
                    title={blog.title}
                    url={currentUrl}
                  />
                </div>
              </div>

              {/* Row 2: Published Date, Updated Date & Read Time */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs sm:text-sm text-gray-700 font-medium mb-6">
                {publishedDate && (
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-gray-700">
                      <Calendar className="h-3.5 w-3.5" />
                    </div>
                    <span>
                      Published on:{' '}
                      <span className="font-semibold text-gray-900">
                        {new Date(publishedDate).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </span>
                  </div>
                )}

                {hasUpdated && blog.updated_at && (
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-gray-700">
                      <Calendar className="h-3.5 w-3.5" />
                    </div>
                    <span>
                      Updated on:{' '}
                      <span className="font-semibold text-gray-900">
                        {new Date(blog.updated_at).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </span>
                  </div>
                )}

                {blog.reading_time > 0 && (
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-gray-700">
                      <Clock className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-semibold text-gray-900">
                      {blog.reading_time} min read
                    </span>
                  </div>
                )}
              </div>

              {/* AI Assistant */}
              <BlogAIButtons currentUrl={currentUrl} />
            </div>

            <div className="lg:col-span-5 min-w-0 flex justify-end">
              {featuredImageSrc && (
                <div className="w-full rounded-xl overflow-hidden border border-gray-200/80 bg-white">
                  <Image
                    src={featuredImageSrc}
                    alt={blog.thumbnail_alt || blog.title || 'Blog featured image'}
                    width={540}
                    height={304}
                    className="w-full h-auto object-cover rounded-xl"
                    priority
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Floating Right TOC Tab */}
      <BlogMobileTOC tocItems={tocItems} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8">
          <article className="lg:col-span-9 overflow-hidden">
            <div
              id="blog-main-content"
              className="prose prose-lg prose-gray max-w-none [&_*]:scroll-mt-24"
              suppressHydrationWarning
            >
              <div
                className="blog-content text-gray-800 leading-relaxed [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-gray-900 [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:sm:text-3xl [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:sm:text-2xl [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-900 [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:sm:text-xl [&_p]:text-gray-700 [&_p]:leading-relaxed [&_p]:mb-3 [&_p]:text-sm [&_p]:sm:text-base [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:sm:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:sm:pl-6 [&_ol]:mb-3 [&_li]:text-gray-700 [&_li]:mb-1 [&_li]:text-sm [&_li]:sm:text-base [&_strong]:font-semibold [&_strong]:text-gray-900 [&_em]:text-gray-700 [&_em]:italic [&_blockquote]:border-l-4 [&_blockquote]:border-blue-500 [&_blockquote]:pl-3 [&_blockquote]:sm:pl-4 [&_blockquote]:py-2 [&_blockquote]:bg-blue-50 [&_blockquote]:text-gray-800 [&_blockquote]:italic [&_blockquote]:my-4 [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:sm:px-2 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_code]:sm:text-sm [&_code]:font-mono [&_pre]:bg-gray-900 [&_pre]:text-gray-100 [&_pre]:p-3 [&_pre]:sm:p-4 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_pre]:my-4 [&_pre_code]:bg-transparent [&_pre_code]:text-inherit [&_a]:text-blue-600 [&_a]:hover:text-blue-800 [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_table]:border [&_table]:border-gray-300 [&_table]:my-4 [&_table]:text-sm [&_th]:bg-gray-50 [&_th]:border [&_th]:border-gray-300 [&_th]:px-2 [&_th]:sm:px-4 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td]:border [&_td]:border-gray-300 [&_td]:px-2 [&_td]:sm:px-4 [&_td]:py-2 [&_td]:text-sm"
                dangerouslySetInnerHTML={{ __html: processedContent }}
                suppressHydrationWarning
              />
            </div>

            <div className="mt-6">
              {/* Tags */}
              {(blog.blog_tag_relations.length > 0 ||
                blog.blog_categories?.name ||
                blog.difficulty_level) && (
                <div className="flex flex-wrap items-center gap-1.5 mb-5">
                  {blog.blog_tag_relations
                    .map((relation) => relation.blog_tags?.name)
                    .filter(Boolean)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-0.5 bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-blue-100"
                      >
                        <span className="opacity-60">#</span>
                        {tag}
                      </span>
                    ))}
                  {blog.difficulty_level && (
                    <span className="inline-flex items-center gap-0.5 bg-violet-50 text-violet-600 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-violet-100">
                      <span className="opacity-60">#</span>
                      {blog.difficulty_level}
                    </span>
                  )}
                </div>
              )}

              {/* Share Row (Above Author Card) */}
              <BlogFooterShare title={blog.title} url={currentUrl} />

              {/* Author Card */}
              {blog.authors && (
                <div className="mt-4 p-4 sm:p-5 rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                  <div className="flex items-start gap-4 sm:gap-5">
                    <div className="flex-shrink-0">
                      {blog.authors.avatar_url ? (
                        <Image
                          src={blog.authors.avatar_url}
                          alt={blog.authors.name || 'Author'}
                          width={80}
                          height={80}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shadow-sm"
                        />
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-sm">
                          <User className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base sm:text-lg font-bold text-blue-600 hover:text-blue-700 transition-colors">
                          {blog.authors.slug ? (
                            <Link
                              href={`/blog/author/${blog.authors.slug}`}
                              className="no-underline"
                            >
                              {blog.authors.name || 'PrepBanker Team'}
                            </Link>
                          ) : (
                            blog.authors.name || 'PrepBanker Team'
                          )}
                        </h3>
                        {blog.authors.linkedin_url && (
                          <a
                            href={blog.authors.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${blog.authors.name} on LinkedIn`}
                            className="inline-flex items-center justify-center w-5 h-5 rounded bg-[#0077b5] text-white hover:opacity-90 transition-opacity"
                            title="LinkedIn Profile"
                          >
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                            </svg>
                          </a>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-gray-800 mb-2">
                        {blog.authors.designation || 'Banking Exam Educator'}
                      </p>
                      <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 font-normal">
                        {blog.authors.bio ||
                          `${blog.authors.name || 'PrepBanker Team'} creates clear, aspirant-focused guides for SBI PO, IBPS PO, and banking exams.`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </article>

          <aside className="lg:col-span-3">
            <div className="hidden lg:block bg-white rounded-xl border border-gray-200 p-3 sticky top-24 overflow-hidden shadow-sm">
              <h2 className="text-sm font-bold text-gray-900 bg-gray-100/70 px-4 py-2.5 -mx-3 -mt-3 mb-3.5 border-b border-gray-200/60">
                Table of Contents
              </h2>
              {tocItems.length > 0 ? (
                <TOCNav tree={tocRoot.children} />
              ) : (
                <div className="text-sm text-gray-500 italic">
                  No headings found in this article
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Related Posts */}
      {relatedBlogs.length > 0 && (
        <section className="w-full bg-white border-t border-gray-100 py-16 mt-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                Continue Reading
              </h2>
              <p className="text-gray-600 text-lg">
                Explore more articles you might find interesting
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedBlogs.map((relatedBlog) => {
                const relImg = getImageUrl(relatedBlog.featured_image_url);
                return (
                  <Link
                    href={`/blog/${relatedBlog.slug}`}
                    key={relatedBlog.id}
                    className="group no-underline"
                  >
                    <article className="bg-white rounded-2xl overflow-hidden h-full flex flex-col hover:shadow-2xl transition-all duration-300 border border-gray-100">
                      {relImg && (
                        <div className="relative h-56 overflow-hidden bg-gray-100">
                          <Image
                            src={relImg}
                            alt={relatedBlog.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          {relatedBlog.category_name && (
                            <div className="absolute top-4 left-4">
                              <span className="bg-white/95 backdrop-blur-sm text-blue-600 px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg">
                                {relatedBlog.category_name}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="p-6 flex-1 flex flex-col">
                        <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {relatedBlog.title}
                        </h3>

                        <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
                          {relatedBlog.excerpt}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Clock className="h-4 w-4" />
                            <span>{relatedBlog.reading_time ?? 5} min read</span>
                          </div>
                          <div className="text-blue-600 font-medium text-sm group-hover:translate-x-1 transition-transform">
                            Read more →
                          </div>
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* JSON-LD: Article */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: blog.meta_title || blog.title,
            description: blog.meta_description || blog.excerpt,
            image: featuredImageSrc ? `${SITE_URL}${featuredImageSrc}` : `${SITE_URL}/og-image.png`,
            datePublished: blog.published_at,
            dateModified: blog.updated_at || blog.published_at,
            author: {
              '@type': 'Person',
              name: blog.authors?.name || 'PrepBanker Team',
            },
            reviewer: {
              '@type': 'Person',
              name: blog.reviewer?.name || 'PrepBanker Editorial Team',
            },
            publisher: {
              '@type': 'Organization',
              name: 'PrepBanker',
              logo: {
                '@type': 'ImageObject',
                url: `${SITE_URL}/images/prepbanker-logo-2.png`,
              },
            },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': currentUrl,
            },
          }),
        }}
      />

      {/* JSON-LD: BreadcrumbList */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
              {
                '@type': 'ListItem',
                position: 3,
                name: blog.blog_categories.name,
                item: `${SITE_URL}/blog/category/${blog.blog_categories.slug}`,
              },
              { '@type': 'ListItem', position: 4, name: blog.title, item: currentUrl },
            ],
          }),
        }}
      />

      {/* JSON-LD: HowTo (when defined) */}
      {blog.how_to && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'HowTo',
              name: blog.how_to.name,
              description: blog.how_to.description,
              image: featuredImageSrc ? `${SITE_URL}${featuredImageSrc}` : `${SITE_URL}/og-image.png`,
              ...(blog.how_to.totalTime && { totalTime: blog.how_to.totalTime }),
              step: blog.how_to.steps.map((s) => ({
                '@type': 'HowToStep',
                position: s.step,
                name: s.name,
                text: s.text,
              })),
            }),
          }}
        />
      )}
    </main>
  );
}
