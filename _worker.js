export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Serve crawler files with explicit MIME types.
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

    return env.ASSETS.fetch(request);
  }
};
