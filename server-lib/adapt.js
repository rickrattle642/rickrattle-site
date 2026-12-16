// Adapta os handlers estilo Node (req/res) a Cloudflare Pages Functions (Request/Response),
// com cache de borda para GET quando a resposta traz `s-maxage`.
export async function runNode(handler, request, env) {
  try { globalThis.process = Object.assign(globalThis.process || {}, { env }); } catch (e) { globalThis.process = { env }; }
  const url = new URL(request.url);
  const headers = {};
  request.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  let body;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const t = await request.text();
    try { body = JSON.parse(t); } catch { body = t; }
  }
  const req = { method: request.method, headers, query: Object.fromEntries(url.searchParams), body, url: url.pathname + url.search };
  const out = { status: 200, headers: new Headers(), body: null };
  const res = {
    setHeader(k, v) { out.headers.set(k, v); return res; },
    status(c) { out.status = c; return res; },
    json(o) { if (!out.headers.get('Content-Type')) out.headers.set('Content-Type', 'application/json; charset=utf-8'); out.body = JSON.stringify(o); return res; },
    send(b) { out.body = typeof b === 'string' ? b : JSON.stringify(b); return res; },
    end(b) { out.body = b == null ? null : String(b); return res; }
  };
  await handler(req, res);
  const nullBody = out.status === 204 || out.status === 304;
  return new Response(nullBody ? null : out.body, { status: out.status, headers: out.headers });
}

export async function serve(handler, ctx) {
  const { request, env } = ctx;
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (cache && request.method === 'GET') {
    const hit = await cache.match(request);
    if (hit) return hit;
  }
  const resp = await runNode(handler, request, env);
  if (cache && request.method === 'GET' && resp.status === 200 && /s-maxage=([1-9]\d*)/.test(resp.headers.get('Cache-Control') || '')) {
    ctx.waitUntil(cache.put(request, resp.clone()));
  }
  return resp;
}
