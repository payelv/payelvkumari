// POST /api/save  (header x-admin-key, body = site content JSON) -> publishes it
import { isAdmin, save, json, storageReady } from './_lib.js';
export async function POST(request) {
  if (!(await isAdmin(request))) return json({ ok: false, error: 'wrong-password' }, 401);
  if (!storageReady()) return json({ ok: false, error: 'storage-not-connected' }, 503);
  let content;
  try { content = await request.json(); } catch { return json({ ok: false, error: 'bad-json' }, 400); }
  if (!content || typeof content !== 'object' || !content.sections || !content.meta) return json({ ok: false, error: 'not-site-content' }, 400);
  const text = JSON.stringify(content);
  if (text.length > 900000) return json({ ok: false, error: 'too-big' }, 413);
  try {
    await save('site/content.json', text, 'application/json', 60);
    // keep a dated backup of every save
    await save('backups/content-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json', text, 'application/json', 60);
    return json({ ok: true });
  } catch (e) {
    return json({ ok: false, error: 'save-failed', detail: String(e && e.message || e).slice(0, 200) }, 500);
  }
}
