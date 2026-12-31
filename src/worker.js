export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const response = url.pathname === "/resume"
      ? new Response(null, {
          status: 302,
          headers: { Location: "/#resume", "Cache-Control": "no-cache" },
        })
      : await env.ASSETS.fetch(request);

    const headers = new Headers(response.headers);
    if (url.hostname !== env.PRODUCTION_HOST) {
      headers.set("X-Robots-Tag", "noindex");
    }

    if (response.status === 200) {
      const contentType = headers.get("Content-Type") || "";
      headers.set(
        "Cache-Control",
        contentType.includes("text/html") ||
          contentType.includes("application/pdf") ||
          url.pathname.toLowerCase().endsWith(".pdf")
          ? "no-cache"
          : "public, max-age=86400",
      );
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
