// PATH: lib/data/blogs/adapter.ts
// ─────────────────────────────────────────
// PrepBanker — Adapter mapping local blog & author data
// to the /blog routes and client components.
// ─────────────────────────────────────────
import { BLOGS } from '@/lib/data/blogs/blogs';
import { authors, type AuthorData } from '@/lib/data/authors';
import type { Blog as LocalBlog, BlogCategory } from '@/types/blogs';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://prepbanker.com';

export interface BlogListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  featured_image_url?: string;
  reading_time?: number;
  published_at?: string;
  created_at?: string;
  author_name?: string;
  is_featured?: boolean;
  difficulty_level?: string;
  view_count?: number;
  like_count?: number;
  exam_name?: string;
  exam_short_code?: string;
  category_name?: string;
  category_slug?: string;
  status?: string;
}

export interface CategorySummary {
  name: string;
  slug: string;
  description?: string;
  count: number;
}

export interface BlogDetailPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image_url?: string;
  thumbnail_alt?: string;
  reading_time: number;
  published_at: string;
  created_at: string;
  updated_at: string;
  is_featured: boolean;
  difficulty_level: string;
  view_count: number;
  like_count: number;
  share_count: number;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string[];
  canonical_url?: string;
  og_image_url?: string;
  related_exams?: string[];
  how_to?: LocalBlog['howTo'];
  authors: {
    name: string;
    slug: string;
    designation?: string;
    avatar_url?: string;
    bio?: string;
    linkedin_url?: string;
  };
  reviewer: {
    name: string;
    slug?: string;
  };
  blog_categories: {
    name: string;
    slug: string;
  };
  blog_tag_relations: Array<{
    blog_tags: {
      name: string;
      slug: string;
    };
  }>;
}

export interface AuthorProfileView {
  slug: string;
  name: string;
  jobTitle: string;
  bio: string;
  avatar_url?: string;
  linkedin_url?: string;
  expertise: string[];
  bankingExamRecord?: string;
  role: 'author' | 'reviewer';
  blogs: BlogListItem[];
  totalBlogs: number;
}

const EXISTING_PROFILE_AVATARS = new Set<string>([
  '/images/profile/yashraj-deshmukh.jpeg',
]);

export function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getSafeAvatarUrl(authorSlug: string): string | undefined {
  const profile = authors[authorSlug];
  const candidate = profile?.photo || profile?.avatar;
  if (candidate && EXISTING_PROFILE_AVATARS.has(candidate)) {
    return candidate;
  }
  return undefined;
}

function toBlogListItem(blog: LocalBlog): BlogListItem {
  const categorySlug = slugifyCategory(blog.category);
  const examShortCode = blog.relatedExams?.[0]?.toUpperCase();
  return {
    id: blog.id,
    title: blog.title,
    slug: blog.slug,
    excerpt: blog.excerpt,
    content: blog.content,
    featured_image_url: blog.featuredImage,
    reading_time: blog.readTimeMinutes,
    published_at: blog.publishedAt,
    created_at: blog.publishedAt,
    author_name: blog.author.name,
    is_featured: Boolean(blog.isFeatured),
    difficulty_level: blog.difficulty,
    view_count: blog.viewCount ?? 0,
    like_count: 0,
    exam_name: examShortCode,
    exam_short_code: examShortCode,
    category_name: blog.category,
    category_slug: categorySlug,
    status: 'published',
  };
}

function sortByPublishedDesc(items: LocalBlog[]): LocalBlog[] {
  return [...items].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getAllBlogPosts(): BlogListItem[] {
  return sortByPublishedDesc(BLOGS).map(toBlogListItem);
}

const CATEGORY_DESCRIPTIONS: Partial<Record<BlogCategory, string>> = {
  'Exam Strategy': 'Proven study plans, mock test analysis frameworks, and section-wise strategies for SBI PO and IBPS PO.',
  'Current Affairs': 'Monthly banking awareness and current affairs compilations tailored for banking Mains and interviews.',
  'Study Tips': 'Speed-building techniques for Quantitative Aptitude, Reasoning, and English Language sections.',
  'RBI & Economy': 'Concise RBI Monetary Policy notes, key rates, and macroeconomic updates for General Awareness.',
  'Government Schemes': 'Updated summaries of central government welfare and financial inclusion schemes for banking exams.',
  'Interview Tips': 'Model answers, GD tips, and panel guidance from SBI PO and IBPS PO toppers.',
  'Banking Awareness': 'Core banking terminology, regulations, and institutional knowledge for bank PO aspirants.',
  'Success Stories': 'Real preparation journeys and actionable takeaways from selected candidates.',
};

export function getBlogCategories(): CategorySummary[] {
  const counts = new Map<string, { name: BlogCategory; count: number }>();
  for (const blog of BLOGS) {
    const slug = slugifyCategory(blog.category);
    const existing = counts.get(slug);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(slug, { name: blog.category, count: 1 });
    }
  }

  return Array.from(counts.entries()).map(([slug, info]) => ({
    name: info.name,
    slug,
    description: CATEGORY_DESCRIPTIONS[info.name],
    count: info.count,
  }));
}

export function getCategoryBySlug(slug: string): CategorySummary | null {
  return getBlogCategories().find((cat) => cat.slug === slug) ?? null;
}

export function getBlogsByCategorySlug(slug: string): BlogListItem[] {
  return sortByPublishedDesc(BLOGS)
    .filter((b) => slugifyCategory(b.category) === slug)
    .map(toBlogListItem);
}

export function getBlogDetailBySlug(slug: string): BlogDetailPost | null {
  const blog = BLOGS.find((b) => b.slug === slug);
  if (!blog) return null;

  const authorSlug = blog.author.id;
  const authorProfile: AuthorData | undefined = authors[authorSlug];
  const categorySlug = slugifyCategory(blog.category);
  const reviewer = authors['divya-bhosale'];

  return {
    id: blog.id,
    title: blog.title,
    slug: blog.slug,
    excerpt: blog.excerpt,
    content: blog.content,
    featured_image_url: blog.featuredImage,
    thumbnail_alt: blog.title,
    reading_time: blog.readTimeMinutes,
    published_at: blog.publishedAt,
    created_at: blog.publishedAt,
    updated_at: blog.updatedAt || blog.publishedAt,
    is_featured: Boolean(blog.isFeatured),
    difficulty_level: blog.difficulty || 'Intermediate',
    view_count: blog.viewCount ?? 0,
    like_count: 0,
    share_count: 0,
    meta_title: blog.metaTitle || blog.title,
    meta_description: blog.metaDescription || blog.excerpt,
    meta_keywords: blog.keywords || [],
    canonical_url: `/blog/${blog.slug}`,
    og_image_url: blog.featuredImage,
    related_exams: blog.relatedExams,
    how_to: blog.howTo,
    authors: {
      name: authorProfile?.name || blog.author.name,
      slug: authorProfile?.slug || authorSlug,
      designation: authorProfile?.jobTitle || blog.author.designation,
      avatar_url: getSafeAvatarUrl(authorSlug),
      bio: authorProfile?.bio || blog.author.bio,
      linkedin_url: authorProfile?.linkedinUrl || undefined,
    },
    reviewer: {
      name: reviewer?.name || 'PrepBanker Editorial Team',
      slug: reviewer?.slug,
    },
    blog_categories: {
      name: blog.category,
      slug: categorySlug,
    },
    blog_tag_relations: blog.tags.map((tag) => ({
      blog_tags: {
        name: tag.label,
        slug: tag.slug,
      },
    })),
  };
}

export function getRelatedBlogPosts(currentSlug: string, limit = 3): BlogListItem[] {
  const current = BLOGS.find((b) => b.slug === currentSlug);
  if (!current) return [];

  const sameCategory = sortByPublishedDesc(
    BLOGS.filter((b) => b.slug !== currentSlug && b.category === current.category)
  );
  const fallback = sortByPublishedDesc(
    BLOGS.filter((b) => b.slug !== currentSlug && b.category !== current.category)
  );

  return [...sameCategory, ...fallback].slice(0, limit).map(toBlogListItem);
}

export function getAllAuthorProfiles(): AuthorProfileView[] {
  return Object.values(authors).map((author) => {
    const written = sortByPublishedDesc(
      BLOGS.filter((b) => b.author.id === author.slug)
    ).map(toBlogListItem);

    return {
      slug: author.slug,
      name: author.name,
      jobTitle: author.jobTitle,
      bio: author.bio,
      avatar_url: getSafeAvatarUrl(author.slug),
      linkedin_url: author.linkedinUrl || undefined,
      expertise: author.subjectsCovered,
      bankingExamRecord: author.bankingExamRecord,
      role: author.role,
      blogs: written,
      totalBlogs: written.length,
    };
  });
}

export function getAuthorProfileBySlug(slug: string): AuthorProfileView | null {
  return getAllAuthorProfiles().find((a) => a.slug === slug) ?? null;
}
