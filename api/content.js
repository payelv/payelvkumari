// GET /api/content -> the latest saved site content (or 404 before the first save)
import { read, json, storageReady } from './_lib.js';
export async function GET() {
  if (!storageReady()) return json({ error: 'storage-not-connected' }, 404);
  try {
    const r = await read('site/content.json', true);
    if (!r || r.statusCode !== 200) return json({ error: 'not-saved-yet' }, 404);
    const text = await new Response(r.stream).text();
    return new Response(text, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  } catch (e) {
    return json({ error: 'read-failed' }, 500);
  }
}
