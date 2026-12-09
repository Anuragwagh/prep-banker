import { getBlogCategories, SITE_URL } from '@/lib/data/blogs/adapter';

export const revalidate = 86400;

export async function GET() {
  const categories = getBlogCategories();
  const lastMod = new Date().toISOString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${categories
    .map(
      (category) => `
    <url>
      <loc>${SITE_URL}/blog/category/${category.slug}</loc>
      <lastmod>${lastMod}</lastmod>
      <changefreq>weekly</changefreq>
      <priority>0.6</priority>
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
