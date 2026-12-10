// POST /api/login  (header x-admin-key) -> checks the admin password
import { isAdmin, json, storageReady, passwordSet } from './_lib.js';
export async function POST(request) {
  if (!passwordSet()) return json({ ok: false, error: 'no-password-set' }, 503);
  if (!(await isAdmin(request))) return json({ ok: false, error: 'wrong-password' }, 401);
  return json({ ok: true, storage: storageReady() });
}
