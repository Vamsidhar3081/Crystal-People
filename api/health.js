// Tiny database ping. A scheduled GitHub Action calls this daily so the
// free Supabase project never looks inactive (see .github/workflows/keep-alive.yml).
export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(200).json({ ok: false, reason: 'not_configured' });
  try {
    const r = await fetch(`${url}/rest/v1/employees?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    return res.status(200).json({ ok: r.ok, status: r.status });
  } catch {
    return res.status(200).json({ ok: false, reason: 'unreachable' });
  }
}
