// Shared helpers for the admin API. Files starting with _ are not public endpoints.
import { put, get } from '@vercel/blob';
import { createHash, timingSafeEqual } from 'node:crypto';

let ACCESS = process.env.BLOB_ACCESS || null; // 'public' or 'private', worked out on first use

export function storageReady() { return !!process.env.BLOB_READ_WRITE_TOKEN; }
export function passwordSet() { return !!process.env.ADMIN_PASSWORD; }

export function checkPassword(given) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || typeof given !== 'string' || !given) return false;
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(real).digest();
  return timingSafeEqual(a, b);
}

export async function isAdmin(request) {
  const ok = checkPassword(request.headers.get('x-admin-key') || '');
  if (!ok) await new Promise(r => setTimeout(r, 500)); // slow down guessing
  return ok;
}

export async function save(pathname, body, contentType, maxAge) {
  const opts = (access) => ({ access, addRandomSuffix: false, allowOverwrite: true, contentType, cacheControlMaxAge: maxAge || 60 });
  const order = ACCESS ? [ACCESS, ACCESS === 'public' ? 'private' : 'public'] : ['public', 'private'];
  let lastErr;
  for (const access of order) {
    try { const r = await put(pathname, body, opts(access)); ACCESS = access; return r; }
    catch (e) { lastErr = e; }
  }
  throw lastErr;
}

export async function read(pathname, fresh) {
  // try the known access type first; only trust a type once it actually returns the file
  const order = ACCESS ? [ACCESS, ACCESS === 'public' ? 'private' : 'public'] : ['public', 'private'];
  let lastErr = null;
  for (const access of order) {
    try {
      const r = await get(pathname, { access, useCache: !fresh });
      if (r) { ACCESS = access; return r; }
    } catch (e) { lastErr = e; }
  }
  if (lastErr && !/not.?found/i.test(String(lastErr.name || '') + String(lastErr.message || ''))) throw lastErr;
  return null;
}

export function json(data, status, extra) {
  return new Response(JSON.stringify(data), { status: status || 200, headers: Object.assign({ 'content-type': 'application/json', 'cache-control': 'no-store' }, extra || {}) });
}
