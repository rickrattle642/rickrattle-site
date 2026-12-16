// GET /api/barraca/state
// Public read endpoint for the public page + OBS overlay. No auth.
//   ?lite=1   → skips followers/era archive (public page + overlay use this)
//   ?fresh=1  → bypasses the CDN cache (admin panel only)
// Edge-cached for a few seconds so N viewers polling = ~1 function run per window, not N.

import { readFullState, jsonResponse } from './barraca-shared.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return jsonResponse(res, 200, {});
  if (req.method !== 'GET') return jsonResponse(res, 405, { error: 'Method not allowed' });
  const q = req.query || {};
  const fresh = q.fresh === '1';
  const lite = q.lite === '1';
  try {
    const state = await readFullState(lite);
    return jsonResponse(res, 200, state, fresh ? 'no-store, max-age=0' : 'public, s-maxage=5, stale-while-revalidate=15');
  } catch (err) {
    return jsonResponse(res, 500, { error: err.message || String(err) }, 'public, s-maxage=5');
  }
}
