export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    // HTML must never outlive a deployment: an edge copy of the previous build
    // serves stale pages and 404s new routes. Assets are content-hashed already.
    if (request.url.includes("/_next/static/")) return response;
    const headers = new Headers(response.headers);
    headers.set("cache-control", "public, max-age=0, s-maxage=0, must-revalidate");
    return new Response(response.body, { status: response.status, headers });
    return response;
  },
};
