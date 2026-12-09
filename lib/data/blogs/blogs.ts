// PATH: lib/data/blogs/blogs.ts
// ─────────────────────────────────────────
// PrepBanker — Blog Data
// ─────────────────────────────────────────
import type { Blog, BlogAuthor, BlogSidebarData } from '@/types/blogs';

// ─── Authors ──────────────────────────────
export const AUTHORS: Record<string, BlogAuthor> = {
  riya: {
    id: 'riya-sharma',
    name: 'Riya Sharma',
    designation: 'Senior Banking Faculty, 8+ Yrs',
    bio: 'Former RBI officer and banking exam mentor with 8+ years of teaching experience.',
  },
  arjun: {
    id: 'arjun-mehta',
    name: 'Arjun Mehta',
    designation: 'IBPS PO AIR 12 (2022)',
    bio: 'Qualified IBPS PO, SBI Clerk, and RRB PO. Shares practical strategies for exam success.',
  },
  priya: {
    id: 'priya-nair',
    name: 'Priya Nair',
    designation: 'Current Affairs Analyst',
    bio: 'Tracks RBI policy, economy news, and government schemes daily for exam aspirants.',
  },
  vikram: {
    id: 'vikram-singh',
    name: 'Vikram Singh',
    designation: 'Quantitative Aptitude Expert',
    bio: 'Engineering graduate turned banking coach. Specialises in Data Interpretation and Quant.',
  },
};

// ─── Blog Data ────────────────────────────
export const BLOGS: Blog[] = [];

// ─── Sidebar Data ──────────────────────────
export const BLOG_SIDEBAR_DATA: BlogSidebarData = {
  latestPosts: [],
  topRated: [],
  popularCategories: [],
};

// ─── Helpers ──────────────────────────────

/** Get a single blog by slug */
export function getBlogBySlug(slug: string): Blog | undefined {
  return BLOGS.find(b => b.slug === slug);
}

/** Get all blogs optionally filtered by category */
export function getBlogsByCategory(category?: string): Blog[] {
  if (!category || category === 'All') return BLOGS;
  return BLOGS.filter(b => b.category === category);
}

/** Get paginated blogs */
export function getPaginatedBlogs(
  page = 1,
  perPage = 6,
  category?: string,
  search?: string,
): { blogs: Blog[]; total: number; totalPages: number } {
  let filtered = getBlogsByCategory(category);

  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(b =>
      b.title.toLowerCase().includes(q) ||
      b.excerpt?.toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / perPage);
  const start = (page - 1) * perPage;
  const blogs = filtered.slice(start, start + perPage);
  return { blogs, total, totalPages };
}

/** Get related blogs (same category, excluding current) */
export function getRelatedBlogs(currentSlug: string, limit = 3): Blog[] {
  const current = getBlogBySlug(currentSlug);
  if (!current) return [];
  return BLOGS
    .filter(b => b.slug !== currentSlug && b.category === current.category)
    .slice(0, limit);
}

/** Format date for display: "May 20, 2026" */
export function formatBlogDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}