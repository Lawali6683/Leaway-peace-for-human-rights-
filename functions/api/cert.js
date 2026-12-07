const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const mk = () => { const b = new Uint8Array(10); crypto.getRandomValues(b); return 'LP-' + [...b].map(v => CH[v % CH.length]).join('') }

function cfg(env) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY
  if (!key) return null
  return { base, h: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } }
}

export async function onRequestPost({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  const name = String(b.name || '').trim().replace(/\s+/g, ' ')
  const pct = Number(b.pct)
  const lang = String(b.lang || '')
  if (name.length < 3 || name.length > 80 || !Number.isInteger(pct) || pct < 51 || pct > 100 || !['en', 'ha', 'ig', 'yo'].includes(lang)) {
    return J({ error: 'Invalid data.' }, 400)
  }
  for (let i = 0; i < 3; i++) {
    const code = mk()
    const r = await fetch(`${c.base}/rest/v1/certificates`, {
      method: 'POST',
      headers: { ...c.h, Prefer: 'return=representation' },
      body: JSON.stringify({ code, name, pct, lang })
    })
    if (r.ok) { const rows = await r.json(); return J({ code: rows[0].code }) }
    if (r.status !== 409) return J({ error: 'Could not save.' }, 502)
  }
  return J({ error: 'Could not save.' }, 502)
}

export async function onRequestGet({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  const code = new URL(request.url).searchParams.get('code') || ''
  if (!/^LP-[A-Z2-9]{10}$/.test(code)) return J({ error: 'Invalid code.' }, 400)
  const r = await fetch(`${c.base}/rest/v1/certificates?code=eq.${code}&select=code,name,pct,lang,completed_at&limit=1`, { headers: c.h })
  if (!r.ok) return J({ error: 'Lookup failed.' }, 502)
  const rows = await r.json()
  if (!rows.length) return J({ error: 'Not found.' }, 404)
  return J(rows[0])
}
