import { getAllBlogPosts, SITE_URL } from '@/lib/data/blogs/adapter';

export const revalidate = 21600;

function esc(value: string | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const blogs = getAllBlogPosts().slice(0, 50);

  const items = blogs
    .map((blog) => {
      const url = `${SITE_URL}/blog/${blog.slug}`;
      const description = blog.excerpt || '';
      const pubDate = blog.published_at
        ? new Date(blog.published_at).toUTCString()
        : new Date().toUTCString();

      return `    <item>
      <title>${esc(blog.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${esc(description)}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>PrepBanker Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Banking exam guides, strategy, and current affairs updates for SBI PO and IBPS PO aspirants.</description>
    <language>en-IN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=21600',
    },
  });
}
