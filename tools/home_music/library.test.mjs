import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import worker from './worker.mjs';

const page = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const doc = page.split('<section id="anime">')[1].split('</section>')[0];
const rows = [...doc.matchAll(/<li\b[^>]*data-season="([^"]+)"[\s\S]*?<\/li>/g)];

test('season options represent every watched year, with the latest entries first', () => {
  const menu = doc.split('</select>')[0];
  const filters = [...menu.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
  const months = rows.map(([row]) => row.match(/datetime="(\d{4}-\d{2})"/)[1]);
  assert.deepEqual(months, [...months].sort().reverse());
  assert.deepEqual(new Set(filters), new Set(rows.map(([, season]) => season)));
  assert.ok(rows.some(([row, season]) => season === '2025-fall' && row.includes('2025-10') && row.includes('けいおん！')));
  assert.ok(rows.some(([row, season]) => season === '2026-spring' && row.includes('2026-05') && row.includes('少女☆歌劇')));
});

test('each soundtrack matches its show and has a streaming endpoint', async () => {
  const songs = {
    'seitokai': ['seitokai'], 'your-lie-in-april': ['seven-colors'], clannad: ['little-palm'],
    'yuru-camp': ['shiny-days'], mugendai: ['impulse'], 'yani-neko': ['nanmonee'],
    'smoking-behind-the-supermarket': ['kuzurinen'], 'kamiina-botan': ['mebuku'],
    'revue-starlight': ['rondo'], 'cosmic-princess-kaguya': ['ray', 'remember'], 'k-on': ['tenshi'],
  };
  assert.doesNotMatch(doc, /music\.163\.com|\.mp3|download=|<iframe/i);
  const found = new Set();
  for (const [row] of rows) {
    const cover = row.match(/assets\/home\/([\w-]+)\.jpg/)[1];
    const tracks = [...row.matchAll(/data-song="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(tracks, songs[cover] || [], cover);
    const options = [...row.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(options, tracks.length > 1 ? tracks : []);
    for (const slug of tracks) {
      found.add(cover);
      const res = await worker.fetch(new Request('https://audio.example/v1/listen/' + slug, {method: 'HEAD'}),
        { AUDIO: {head: async () => ({size: 1})} });
      assert.equal(res.status, 200, slug);
    }
  }
  assert.equal(found.size, Object.keys(songs).length);
});
