// POST /api/upload  (header x-admin-key, body {name, type, data: base64}) -> stores a photo
import { isAdmin, save, json, storageReady } from './_lib.js';
const OK = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
export async function POST(request) {
  if (!(await isAdmin(request))) return json({ ok: false, error: 'wrong-password' }, 401);
  if (!storageReady()) return json({ ok: false, error: 'storage-not-connected' }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: 'bad-json' }, 400); }
  const ext = OK[b && b.type];
  if (!ext || typeof b.data !== 'string') return json({ ok: false, error: 'photos only (jpg, png, webp, gif)' }, 400);
  const bytes = Buffer.from(b.data, 'base64');
  if (bytes.length > 4000000) return json({ ok: false, error: 'photo too big' }, 413);
  const base = String(b.name || 'photo').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'photo';
  const path = 'uploads/' + Date.now().toString(36) + '-' + base + '.' + ext;
  try {
    await save(path, bytes, b.type, 31536000);
    return json({ ok: true, url: '/api/file?p=' + path });
  } catch (e) {
    return json({ ok: false, error: 'upload-failed', detail: String(e && e.message || e).slice(0, 200) }, 500);
  }
}
