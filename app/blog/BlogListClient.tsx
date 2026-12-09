'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  FileText,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useState, useMemo } from 'react';
import type { BlogListItem, CategorySummary } from '@/lib/data/blogs/adapter';

export type Blog = BlogListItem;
export type Category = CategorySummary;

const getImageUrl = (imageUrl?: string | null): string | null => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  if (imageUrl.startsWith('/')) return imageUrl;
  return `/images/${imageUrl}`;
};

interface BlogListClientProps {
  initialBlogs: Blog[];
  initialCategories: Category[];
  initialCategorySlug?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}

const blogsPerPage = 6;

export default function BlogListClient({
  initialBlogs,
  initialCategories,
  initialCategorySlug = 'all',
  pageTitle = 'Blog & Articles',
  pageSubtitle = 'Strategies, guides and tips from expert banking educators',
}: BlogListClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filteredBlogs = useMemo(() => {
    let filtered = [...initialBlogs];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (blog) =>
          blog.title?.toLowerCase().includes(query) ||
          blog.excerpt?.toLowerCase().includes(query) ||
          blog.exam_name?.toLowerCase().includes(query) ||
          blog.author_name?.toLowerCase().includes(query) ||
          blog.category_name?.toLowerCase().includes(query)
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((blog) => blog.category_slug === selectedCategory);
    }

    return filtered;
  }, [initialBlogs, searchQuery, selectedCategory]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
    setIsDropdownOpen(false);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setCurrentPage(1);
  };

  const showHeroLayout =
    currentPage === 1 &&
    !searchQuery &&
    selectedCategory === 'all' &&
    initialBlogs.length > 0;

  const availableGridBlogs = useMemo(() => {
    if (!searchQuery && selectedCategory === 'all') {
      return filteredBlogs.slice(5);
    }
    return filteredBlogs;
  }, [filteredBlogs, searchQuery, selectedCategory]);

  const totalPages = Math.ceil(availableGridBlogs.length / blogsPerPage);
  const totalBlogs = filteredBlogs.length;

  const gridBlogs = useMemo(() => {
    const startIndex = (currentPage - 1) * blogsPerPage;
    return availableGridBlogs.slice(startIndex, startIndex + blogsPerPage);
  }, [availableGridBlogs, currentPage]);

  const availableCategories = useMemo(() => {
    const opts = [{ id: 'all', name: 'All Articles' }];
    initialCategories.forEach((cat) => {
      if (cat.count > 0 || cat.slug === selectedCategory) {
        opts.push({ id: cat.slug, name: cat.name });
      }
    });
    return opts;
  }, [initialCategories, selectedCategory]);

  const selectedCategoryName =
    availableCategories.find((c) => c.id === selectedCategory)?.name || 'All Articles';

  const formatDate = (iso?: string, opts?: Intl.DateTimeFormatOptions) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString(
      'en-IN',
      opts ?? { year: 'numeric', month: 'short', day: 'numeric' }
    );
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Compact Header */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{pageTitle}</h1>
              <p className="text-sm text-gray-500 mt-0.5">{pageSubtitle}</p>
            </div>

            {/* Search + Filter inline */}
            <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  aria-label="Search articles"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full sm:w-64 border border-gray-200 bg-gray-50/50 hover:bg-white focus:bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900 placeholder:text-gray-400 transition-all shadow-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="listbox"
                    className="w-full sm:w-52 flex items-center justify-between px-4 py-2 border border-gray-200 rounded-xl bg-white hover:border-gray-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-medium text-gray-800 transition-all shadow-sm"
                  >
                    <span className="truncate">{selectedCategoryName}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-gray-400 ml-2 transition-transform duration-200 flex-shrink-0 ${
                        isDropdownOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>

                  {isDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={() => setIsDropdownOpen(false)}
                      />
                      <div
                        role="listbox"
                        aria-label="Filter by category"
                        className="absolute right-0 mt-1.5 w-full sm:w-56 bg-white border border-gray-100 rounded-xl shadow-xl z-30 py-1.5 overflow-hidden"
                      >
                        {availableCategories.map((category) => {
                          const isSelected = selectedCategory === category.id;
                          return (
                            <button
                              key={category.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => handleCategoryChange(category.id)}
                              className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors ${
                                isSelected
                                  ? 'bg-blue-50/80 text-blue-600 font-semibold'
                                  : 'text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              <span className="truncate">{category.name}</span>
                              {isSelected && (
                                <Check className="h-4 w-4 text-blue-600 ml-2 flex-shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                {(searchQuery || selectedCategory !== 'all') && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    aria-label="Clear filters"
                    className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-gray-500 transition-all shadow-sm"
                    title="Clear filters"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Blog Section — only on first page with no filters */}
      {showHeroLayout && (
        <section className="pt-8 pb-4 sm:pt-12 sm:pb-6 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Featured Hero Card */}
              <div className="lg:col-span-7 flex flex-col">
                <Link
                  href={`/blog/${initialBlogs[0].slug}`}
                  className="group flex-1 flex flex-col bg-gradient-to-br from-blue-50/70 via-slate-50/50 to-white border border-blue-100/80 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 no-underline"
                >
                  <div className="aspect-[16/9] bg-gray-50 relative rounded-t-3xl overflow-hidden flex items-center justify-center">
                    {initialBlogs[0].featured_image_url &&
                    getImageUrl(initialBlogs[0].featured_image_url) ? (
                      <Image
                        src={getImageUrl(initialBlogs[0].featured_image_url)!}
                        alt={initialBlogs[0].title}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <FileText className="h-16 w-16 text-gray-400" />
                      </div>
                    )}
                    <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                      <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-md text-gray-800 shadow-sm border border-white/60">
                        {initialBlogs[0].category_name || 'Featured'}
                      </span>
                      {initialBlogs[0].is_featured && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-400 text-slate-950">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {initialBlogs[0].title}
                      </h2>
                      <p className="text-gray-600 text-sm sm:text-base line-clamp-2 mb-4 font-normal leading-relaxed">
                        {initialBlogs[0].excerpt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-gray-600 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <span>{initialBlogs[0].author_name || 'PrepBanker Team'}</span>
                        <span>•</span>
                        <span suppressHydrationWarning>
                          {formatDate(initialBlogs[0].published_at)}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-blue-600 group-hover:translate-x-0.5 transition-transform">
                        Read article <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Recent Articles Sidebar List */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Recent Articles</h2>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                    Top Stories
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between space-y-3">
                  {initialBlogs.slice(1, 5).map((blog) => (
                    <Link
                      key={blog.id}
                      href={`/blog/${blog.slug}`}
                      className="group block bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all duration-300 no-underline"
                    >
                      <div className="flex gap-4 items-center">
                        <div className="flex-shrink-0 w-32 h-24 bg-gray-100 rounded-xl overflow-hidden relative border border-gray-100 flex items-center justify-center">
                          {blog.featured_image_url &&
                          getImageUrl(blog.featured_image_url) ? (
                            <Image
                              src={getImageUrl(blog.featured_image_url)!}
                              alt={blog.title}
                              fill
                              sizes="128px"
                              className="object-cover group-hover:scale-105 transition-transform duration-300 rounded-xl"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-blue-50">
                              <FileText className="h-6 w-6 text-blue-500" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider block mb-0.5">
                            {blog.category_name || 'Article'}
                          </span>
                          <h3 className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug mb-1">
                            {blog.title}
                          </h3>
                          <p className="text-xs text-gray-500 line-clamp-2 mb-1.5 font-normal leading-relaxed">
                            {blog.excerpt}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
                            <span>{blog.author_name || 'PrepBanker Team'}</span>
                            <span>•</span>
                            <span suppressHydrationWarning>
                              {formatDate(blog.published_at || blog.created_at, {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Blog Articles Grid */}
      <section className="pt-6 pb-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="sr-only">
            {selectedCategory !== 'all' ? `${selectedCategoryName} Articles` : 'More Articles'}
          </h2>

          {gridBlogs.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm">
              <FileText className="mx-auto h-20 w-20 text-gray-300 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Blogs Available</h3>
              <p className="text-gray-600 max-w-md mx-auto px-4 text-sm sm:text-base">
                {searchQuery || selectedCategory !== 'all'
                  ? 'No blogs match your search criteria. Try adjusting your filters.'
                  : "We're working on adding amazing content for you. Check back soon!"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {gridBlogs.map((blog) => (
                <Link
                  key={blog.id}
                  href={`/blog/${blog.slug}`}
                  className="group flex flex-col bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300 no-underline"
                >
                  <div className="aspect-[16/10] bg-gray-100 relative rounded-xl overflow-hidden mb-4">
                    {blog.featured_image_url && getImageUrl(blog.featured_image_url) ? (
                      <Image
                        src={getImageUrl(blog.featured_image_url)!}
                        alt={blog.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-blue-50">
                        <FileText className="h-10 w-10 text-blue-500" />
                      </div>
                    )}
                    {blog.category_name && (
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/95 text-gray-800 shadow-sm">
                        {blog.category_name}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2 line-clamp-2 leading-snug">
                        {blog.title}
                      </h3>
                      <p className="text-gray-500 text-sm line-clamp-2 mb-4 font-normal leading-relaxed">
                        {blog.excerpt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
                      <span>{blog.author_name || 'PrepBanker Team'}</span>
                      <span>•</span>
                      <span suppressHydrationWarning>
                        {formatDate(blog.published_at || blog.created_at)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="mt-12 pt-6 border-t border-gray-100">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600 text-center sm:text-left font-medium">
                Showing page {currentPage} of {Math.max(1, totalPages)} ({totalBlogs} total articles)
              </div>
              <div className="flex items-center space-x-2">
                {currentPage > 1 ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setCurrentPage(currentPage - 1)}
                    aria-label="Previous page"
                    className="inline-flex items-center px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center px-3 sm:px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-400 cursor-not-allowed">
                    <ChevronLeft className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">Previous</span>
                  </span>
                )}

                <div className="flex items-center space-x-1">
                  {Array.from(
                    { length: Math.max(1, Math.min(5, totalPages)) },
                    (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 5) pageNum = i + 1;
                      else if (currentPage <= 3) pageNum = i + 1;
                      else if (currentPage >= totalPages - 2)
                        pageNum = totalPages - 4 + i;
                      else pageNum = currentPage - 2 + i;
                      const isActive = pageNum === currentPage;
                      return (
                        <button
                          type="button"
                          suppressHydrationWarning
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          aria-label={`Page ${pageNum}`}
                          aria-current={isActive ? 'page' : undefined}
                          className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            isActive
                              ? 'bg-blue-600 text-white font-bold shadow-sm'
                              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                  )}
                </div>

                {currentPage < totalPages ? (
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setCurrentPage(currentPage + 1)}
                    aria-label="Next page"
                    className="inline-flex items-center px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4 sm:ml-1" />
                  </button>
                ) : (
                  <span className="inline-flex items-center px-3 sm:px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-400 cursor-not-allowed">
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4 sm:ml-1" />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
