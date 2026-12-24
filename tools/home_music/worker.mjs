const SITE = 'https://yak9ce3teeh.github.io';
const METHODS = 'GET, HEAD, OPTIONS';
const TRACKS = new Set([
  'seitokai', 'seven-colors', 'little-palm', 'shiny-days', 'impulse', 'nanmonee',
  'kuzurinen', 'mebuku', 'rondo', 'ray', 'remember', 'tenshi',
]);

function allowed(headers) {
  if (headers.get('Sec-Fetch-Mode') === 'navigate' || headers.get('Sec-Fetch-Dest') === 'document') {
    return false;
  }
  const origin = headers.get('Origin');
  if (origin !== null) return origin === SITE;
  // Some media players send a referrer without an Origin.
  const referrer = headers.get('Referer');
  return !referrer || referrer === SITE || referrer.startsWith(SITE + '/');
}

function byteRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value);
  if (!match || !size) return null;
  const [, first, last] = match;
  const offset = first ? Number(first) : Math.max(0, size - Number(last));
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  if (offset > end) return null;
  return { offset, length: end - offset + 1 };
}

export default {
  async fetch(request, env) {
    const headers = new Headers({
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Vary': 'Origin, Referer, Sec-Fetch-Mode, Sec-Fetch-Dest',
    });
    const reply = (status, body = null) => new Response(body, { status, headers });
    if (!allowed(request.headers)) return reply(403);
    headers.set('Access-Control-Allow-Origin', SITE);
    headers.set('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Length, Content-Range');

    const url = new URL(request.url);
    const slug = /^\/v1\/listen\/([a-z-]+)$/.exec(url.pathname)?.[1];
    if (!TRACKS.has(slug) || url.search) return reply(404);
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', METHODS);
      headers.set('Access-Control-Allow-Headers', 'Range');
      headers.set('Access-Control-Max-Age', '600');
      return reply(204);
    }
    const head = request.method === 'HEAD';
    if (!head && request.method !== 'GET') {
      headers.set('Allow', METHODS);
      return reply(405);
    }

    const key = `tracks/v1/${slug}.mp3`;
    const requested = request.headers.get('Range');
    try {
      let object = head || requested !== null ? await env.AUDIO.head(key) : await env.AUDIO.get(key);
      if (!object) return reply(404);
      headers.set('Accept-Ranges', 'bytes');
      const { size } = object;
      let range;
      if (requested !== null) {
        range = byteRange(requested, size);
        if (!range) {
          headers.set('Content-Range', `bytes */${size}`);
          return reply(416);
        }
        if (!head) {
          // Keep offsets consistent if a track is replaced during a seek.
          object = await env.AUDIO.get(key, { range, onlyIf: { etagMatches: object.etag } });
          if (!object) return reply(404);
          if (!object.body) return reply(503);
        }
        headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`);
      }
      headers.set('Content-Length', String(range?.length ?? size));
      headers.set('Content-Type', 'audio/mpeg');
      headers.set('Content-Disposition', 'inline');
      headers.set('Cache-Control', 'public, max-age=300, no-transform');
      return reply(range ? 206 : 200, head ? null : object.body);
    } catch {
      return reply(503);
    }
  },
};
