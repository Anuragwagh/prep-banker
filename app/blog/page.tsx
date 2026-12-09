import BlogListClient from './BlogListClient';
import { getAllBlogPosts, getBlogCategories } from '@/lib/data/blogs/adapter';

export const revalidate = 3600;

export default function BlogPage() {
  const blogs = getAllBlogPosts();
  const categories = getBlogCategories();

  return <BlogListClient initialBlogs={blogs} initialCategories={categories} />;
}
