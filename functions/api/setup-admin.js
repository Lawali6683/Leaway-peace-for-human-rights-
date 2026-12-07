const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export async function onRequestPost({ request, env }) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY, pass = env.ADMIN_PASSWORD, sk = env.SETUP_KEY
  if (!key || !pass || !sk) return J({ error: 'Set SUPABASE_SECRET_KEY, ADMIN_PASSWORD and SETUP_KEY in Cloudflare first.' }, 500)
  if (request.headers.get('x-setup-key') !== sk) return J({ error: 'Wrong setup key.' }, 403)
  const h = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }
  const a = await fetch(`${base}/rest/v1/admins?select=email`, { headers: h })
  if (!a.ok) return J({ error: 'Run supabase.sql first.' }, 500)
  const emails = (await a.json()).map(r => r.email)
  const out = []
  for (const email of emails) {
    const r = await fetch(`${base}/auth/v1/admin/users`, { method: 'POST', headers: h, body: JSON.stringify({ email, password: pass, email_confirm: true }) })
    if (r.ok) { out.push({ email, result: 'created' }); continue }
    const l = await fetch(`${base}/auth/v1/admin/users?page=1&per_page=1000`, { headers: h })
    const u = l.ok ? ((await l.json()).users || []).find(x => (x.email || '').toLowerCase() === email.toLowerCase()) : null
    if (!u) { out.push({ email, result: 'failed' }); continue }
    const p = await fetch(`${base}/auth/v1/admin/users/${u.id}`, { method: 'PUT', headers: h, body: JSON.stringify({ password: pass, email_confirm: true }) })
    out.push({ email, result: p.ok ? 'password reset' : 'failed' })
  }
  return J({ results: out })
}
