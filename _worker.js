const NEWS_SOURCES = [
  {
    name: "Odisha Bytes",
    url: "https://odishabytes.com/category/city/bhubaneswar/feed/"
  },
  {
    name: "Google News",
    url: "https://news.google.com/rss/search?q=Bhubaneswar&hl=en-IN&gl=IN&ceid=IN:en"
  }
];

const CACHE_KEY = "https://pandiapada-news-cache.internal/api/news";
const CACHE_TTL = 900;

function decodeXml(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .trim();
}

function tag(block, name) {
  const match = block.match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i"));
  return match ? decodeXml(match[1]) : "";
}

function parseFeed(xml, fallbackSource) {
  const entries = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) || [];
  return entries.map((block) => {
    const title = tag(block, "title");
    const link = tag(block, "link");
    const date = tag(block, "pubDate");
    const source = tag(block, "source") || fallbackSource;
    const description = tag(block, "description").replace(/<[^>]*>/g, " ");
    return { title, link, date, source, description };
  }).filter((item) => {
    const text = (item.title + " " + item.description).toLowerCase();
    return item.title && item.link && /bhubaneswar|bhubaneshwar|ଭୁବନେଶ୍ୱର/.test(text);
  });
}

function json(items, status = 200) {
  return new Response(JSON.stringify({
    updatedAt: new Date().toISOString(),
    refreshMinutes: 15,
    items
  }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=900",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

async function fetchNews() {
  const results = await Promise.allSettled(NEWS_SOURCES.map(async (source) => {
    const response = await fetch(source.url, {
      headers: {
        "User-Agent": "TheBardhansNewsTicker/1.0 (+https://pandiapada-land-website.landinpandiapada.workers.dev)",
        "Accept": "application/rss+xml, application/xml, text/xml"
      },
      cf: { cacheTtl: 900, cacheEverything: true }
    });
    if (!response.ok) throw new Error(source.name + " returned " + response.status);
    const xml = await response.text();
    return parseFeed(xml, source.name);
  }));

  const merged = [];
  for (const result of results) {
    if (result.status === "fulfilled") merged.push(...result.value);
  }

  const unique = new Map();
  for (const item of merged) {
    const key = item.link || item.title;
    if (!unique.has(key)) unique.set(key, item);
  }

  const items = [...unique.values()]
    .map((item) => ({ ...item, timestamp: Date.parse(item.date) || 0 }))
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 12)
    .map(({ title, link, date, source }) => ({ title, link, date, source }));

  return items;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Serve crawler files with explicit MIME types and preserve the static file body.
    if (url.pathname === "/sitemap.xml" || url.pathname === "/robots.txt") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method not allowed", {
          status: 405,
          headers: { Allow: "GET, HEAD" }
        });
      }
      const assetResponse = await env.ASSETS.fetch(request);
      if (!assetResponse.ok) return assetResponse;
      const headers = new Headers(assetResponse.headers);
      headers.set(
        "Content-Type",
        url.pathname === "/sitemap.xml"
          ? "application/xml; charset=utf-8"
          : "text/plain; charset=utf-8"
      );
      headers.set("X-Content-Type-Options", "nosniff");
      headers.set("Cache-Control", "public, max-age=300");
      return new Response(request.method === "HEAD" ? null : assetResponse.body, {
        status: assetResponse.status,
        headers
      });
    }
    if (url.pathname === "/api/news") {
      if (request.method !== "GET") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "GET" } });
      }

      const cache = caches.default;
      const cacheRequest = new Request(CACHE_KEY, { method: "GET" });
      const cached = await cache.match(cacheRequest);
      if (cached) return cached;

      try {
        const items = await fetchNews();
        const response = json(items);
        ctx.waitUntil(cache.put(cacheRequest, response.clone()));
        return response;
      } catch {
        return json([], 503);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
