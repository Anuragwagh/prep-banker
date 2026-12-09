import { getAllBlogPosts, SITE_URL } from '@/lib/data/blogs/adapter';

export const revalidate = 86400;

export async function GET() {
  const blogs = getAllBlogPosts();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${blogs
    .map(
      (blog) => `
    <url>
      <loc>${SITE_URL}/blog/${blog.slug}</loc>
      <lastmod>${new Date(blog.published_at || new Date()).toISOString()}</lastmod>
      <changefreq>weekly</changefreq>
      <priority>0.8</priority>
    </url>`
    )
    .join('')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
