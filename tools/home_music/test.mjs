import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './worker.mjs';

const site = 'https://yak9ce3teeh.github.io';
const path = '/v1/listen/ray';
const key = 'tracks/v1/ray.mp3';
const audio = new TextEncoder().encode('0123456789');

function fixture(data = audio) {
  const reads = [];
  const info = { size: data.length, etag: 'v1', customMetadata: { private: 'secret' } };
  let stream;
  const AUDIO = {
    async head(key) {
      reads.push(['head', key]);
      return info;
    },
    async get(key, options) {
      reads.push(['get', key, options]);
      const { offset, length } = options?.range ?? { offset: 0, length: data.length };
      stream = new ReadableStream({
        start(controller) {
          controller.enqueue(data.subarray(offset, offset + length));
          controller.close();
        },
      });
      return { ...info, body: stream };
    },
  };
  return {
    AUDIO, reads,
    get stream() { return stream; },
    fetch(headers = {}, method = 'GET', route = path) {
      return worker.fetch(new Request('https://audio.example' + route, { headers, method }), { AUDIO });
    },
  };
}

test('streams the original R2 body with inline audio and public playback headers', async () => {
  const f = fixture();
  const response = await f.fetch({ Origin: site, 'Sec-Fetch-Dest': 'audio', 'Sec-Fetch-Site': 'cross-site' });
  assert.equal(response.status, 200);
  assert.deepEqual(f.reads, [['get', key, undefined]]);
  assert.equal(response.body, f.stream);
  assert.equal(await response.text(), '0123456789');
  const h = response.headers;
  assert.equal(h.get('Content-Length'), '10');
  assert.equal(h.get('Content-Type'), 'audio/mpeg');
  assert.equal(h.get('Content-Disposition'), 'inline');
  assert.equal(h.get('Accept-Ranges'), 'bytes');
  assert.equal(h.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(h.get('Access-Control-Allow-Origin'), site);
  assert.match(h.get('Access-Control-Expose-Headers'), /Content-Range/);
  assert.match(h.get('Cache-Control'), /public, max-age=300/);
  assert.doesNotMatch(JSON.stringify([...h]), /secret|tracks\/v1|\.mp3/);
});

test('HEAD checks every allowed key without reading audio', async () => {
  const f = fixture();
  for (const slug of [
    'seitokai', 'seven-colors', 'little-palm', 'shiny-days', 'impulse', 'nanmonee',
    'kuzurinen', 'mebuku', 'rondo', 'ray', 'remember', 'tenshi',
  ]) {
    const r = await f.fetch({}, 'HEAD', '/v1/listen/' + slug);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('Content-Length'), '10');
    assert.equal(r.body, null);
    assert.deepEqual(f.reads.pop(), ['head', `tracks/v1/${slug}.mp3`]);
  }
  assert.deepEqual(f.reads, []);
});

test('single ranges are bounded and fetched from the inspected object version', async () => {
  for (const [range, offset, length] of [
    ['bytes=0-0', 0, 1], ['bytes=2-5', 2, 4], ['bytes=7-', 7, 3],
    ['bytes=-2', 8, 2], ['bytes=-15', 0, 10], ['bytes=8-999', 8, 2],
  ]) {
    const f = fixture();
    const r = await f.fetch({ Range: range });
    assert.equal(r.status, 206);
    assert.deepEqual(f.reads, [['head', key], ['get', key, { range: { offset, length }, onlyIf: { etagMatches: 'v1' } }]]);
    assert.equal(r.headers.get('Content-Range'), `bytes ${offset}-${offset + length - 1}/10`);
    assert.equal(r.headers.get('Content-Length'), String(length));
    assert.equal(r.body, f.stream);
    assert.equal(await r.text(), '0123456789'.slice(offset, offset + length));
  }
  const f = fixture();
  const r = await f.fetch({ Range: 'bytes=-3' }, 'HEAD');
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('Content-Range'), 'bytes 7-9/10');
  assert.equal(r.body, null);
  assert.deepEqual(f.reads, [['head', key]]);
});

test('rejects invalid, multipart and unsatisfiable ranges without reading a body', async () => {
  for (const range of ['', 'bytes=-', 'bytes=-0', 'bytes=10-', 'bytes=4-3', 'bytes=1-2,5-6', 'items=3-4']) {
    const f = fixture();
    const r = await f.fetch({ Range: range });
    assert.equal(r.status, 416, range);
    assert.equal(r.headers.get('Content-Range'), 'bytes */10');
    assert.equal(r.body, null);
    assert.deepEqual(f.reads, [['head', key]]);
  }
  const empty = await fixture(new Uint8Array()).fetch({ Range: 'bytes=0-' });
  assert.equal(empty.status, 416);
  assert.equal(empty.headers.get('Content-Range'), 'bytes */0');
});

test('answers preflight, rejects unknown routes and methods before storage access', async () => {
  const f = fixture();
  const options = await f.fetch({ Origin: site, 'Access-Control-Request-Headers': 'range' }, 'OPTIONS');
  assert.equal(options.status, 204);
  assert.equal(options.headers.get('Access-Control-Allow-Methods'), 'GET, HEAD, OPTIONS');
  assert.equal(options.headers.get('Access-Control-Allow-Headers'), 'Range');
  for (const route of ['/', '/v1/listen/', '/v1/listen/nope', '/tracks/v1/ray.mp3', path + '/', path + '.mp3', path + '?download=1']) {
    assert.equal((await f.fetch({}, 'GET', route)).status, 404);
  }
  const post = await f.fetch({}, 'POST');
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('Allow'), 'GET, HEAD, OPTIONS');
  assert.deepEqual(f.reads, []);
});

test('blocks direct browser navigation and foreign embeds while supporting mobile players', async () => {
  const f = fixture();
  for (const headers of [
    { 'Sec-Fetch-Mode': 'navigate' }, { 'Sec-Fetch-Dest': 'document' },
    { Origin: site, 'Sec-Fetch-Mode': 'navigate' }, { Origin: 'null' },
    { Origin: site + '.example' }, { Referer: site + '.example/page' },
  ]) {
    const r = await f.fetch(headers);
    assert.equal(r.status, 403);
    assert.equal(r.headers.has('Access-Control-Allow-Origin'), false);
  }
  assert.equal((await f.fetch({ Origin: 'https://other.example' }, 'OPTIONS')).status, 403);
  assert.deepEqual(f.reads, []);
  assert.equal((await f.fetch({ Referer: site + '/', 'Sec-Fetch-Dest': 'audio' })).status, 200);
  assert.equal((await f.fetch({})).status, 200);
});

test('missing, changed or unavailable objects yield empty non-cacheable responses', async () => {
  const f = fixture();
  f.AUDIO.get = async () => null;
  assert.equal((await f.fetch()).status, 404);
  assert.equal((await f.fetch({ Range: 'bytes=1-' })).status, 404);
  f.AUDIO.get = async () => ({ size: 20, etag: 'v2' });
  assert.equal((await f.fetch({ Range: 'bytes=1-' })).status, 503);
  f.AUDIO.head = async () => null;
  assert.equal((await f.fetch({}, 'HEAD')).status, 404);
  f.AUDIO.get = async () => { throw new Error('private bucket details'); };
  const r = await f.fetch();
  assert.equal(r.status, 503);
  assert.equal(r.headers.get('Cache-Control'), 'no-store');
  assert.equal(r.body, null);
});
