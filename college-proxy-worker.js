/*
 * Cloudflare Worker: CORS-прокси только для сервера расписания колледжа.
 * Принимает URL только с хоста 94.72.18.202:8083.
 */
const ALLOWED_HOST = "94.72.18.202";
const ALLOWED_PORT = "8083";
const MAX_BYTES = 2 * 1024 * 1024;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400"
};

export default {
  async fetch(request) {
    const requestUrl = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    if (request.method !== "GET") {
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    const value = requestUrl.searchParams.get("url");
    if (!value) return new Response("Missing url parameter", { status: 400, headers: cors });

    let target;
    try {
      target = new URL(value);
    } catch {
      return new Response("Invalid URL", { status: 400, headers: cors });
    }

    if (target.protocol !== "http:" || target.hostname !== ALLOWED_HOST || target.port !== ALLOWED_PORT) {
      return new Response("Only the college schedule host is allowed", { status: 403, headers: cors });
    }

    try {
      const upstream = await fetch(target.href, {
        method: "GET",
        redirect: "manual",
        headers: { "Accept": "text/html,*/*" }
      });
      if (!upstream.ok || (upstream.status >= 300 && upstream.status < 400)) {
        return new Response("College server returned HTTP " + upstream.status + " or redirected the request", { status: 502, headers: cors });
      }

      const body = await upstream.text();
      if (new TextEncoder().encode(body).length > MAX_BYTES) {
        return new Response("Schedule page is larger than 2 MB", { status: 413, headers: cors });
      }

      return new Response(body, {
        status: 200,
        headers: {
          ...cors,
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    } catch {
      return new Response("Could not reach the college schedule server", { status: 502, headers: cors });
    }
  }
};