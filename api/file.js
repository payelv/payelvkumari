// GET /api/file?p=uploads/... -> serves an uploaded photo to visitors
import { read } from './_lib.js';
export async function GET(request) {
  const p = new URL(request.url).searchParams.get('p') || '';
  if (!/^uploads\/[a-z0-9-]+\.(jpg|png|webp|gif)$/.test(p)) return new Response('Not found', { status: 404 });
  try {
    const r = await read(p, false);
    if (!r || r.statusCode !== 200) return new Response('Not found', { status: 404 });
    return new Response(r.stream, { headers: { 'content-type': r.blob.contentType, 'cache-control': 'public, max-age=31536000, immutable' } });
  } catch (e) {
    return new Response('Not found', { status: 404 });
  }
}
