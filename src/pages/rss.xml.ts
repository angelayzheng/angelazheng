import type { APIRoute } from "astro";
import { posts } from "../lib/blog";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export const GET: APIRoute = ({ site }) => {
  if (!site)
    throw new Error("Set the Astro site URL to generate the RSS feed.");

  const blogUrl = escapeXml(new URL("/blog/", site).href);
  const feedUrl = escapeXml(new URL("/rss.xml", site).href);
  const items = posts.map(({ url, frontmatter, timestamp }) => {
    const link = escapeXml(new URL(`${url.replace(/\/$/, "")}/`, site).href);
    const description = frontmatter.description
      ? `\n      <description>${escapeXml(frontmatter.description)}</description>`
      : "";
    const pubDate = Number.isFinite(timestamp)
      ? `\n      <pubDate>${new Date(timestamp).toUTCString()}</pubDate>`
      : "";

    return `    <item>
      <title>${escapeXml(frontmatter.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>${description}${pubDate}
    </item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog | Angela Zheng</title>
    <link>${blogUrl}</link>
    <description>thoughts of an overthinker</description>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
