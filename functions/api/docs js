const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

function cfg(env) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY
  if (!key) return null
  return { base, key, h: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } }
}

const CODE = /^LPFHRA\/\d{4,}\/[A-Z]{3,5}\/[A-Z]{3}$/
const pathOf = code => code.replace(/\//g, '_') + '.pdf'

async function adminOf(request, c) {
  const t = (request.headers.get('Authorization') || '').replace(/^Bearer /, '')
  if (!t) return null
  const u = await fetch(`${c.base}/auth/v1/user`, { headers: { apikey: c.key, Authorization: `Bearer ${t}` } })
  if (!u.ok) return null
  const em = String((await u.json()).email || '').toLowerCase()
  if (!em) return null
  const r = await fetch(`${c.base}/rest/v1/admins?email=eq.${encodeURIComponent(em)}&select=email`, { headers: c.h })
  const rows = r.ok ? await r.json() : []
  return rows.length ? em : null
}

export async function onRequestPost({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  const code = String(b.code || ''), email = String(b.email || '').trim().toLowerCase(), pdf = String(b.pdf || '')
  if (!CODE.test(code) || !pdf || pdf.length > 8000000 || !/^[A-Za-z0-9+/=]+$/.test(pdf)) return J({ error: 'Invalid data.' }, 400)
  const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=email,status&limit=1`, { headers: c.h })
  const rows = r.ok ? await r.json() : []
  if (!rows.length || rows[0].email.toLowerCase() !== email) return J({ error: 'This email does not match the registration.' }, 403)
  if (rows[0].status !== 'pending') return J({ error: 'Documents can only be added before confirmation.' }, 403)
  const bin = Uint8Array.from(atob(pdf), ch => ch.charCodeAt(0))
  if (bin.length < 4 || String.fromCharCode(...bin.slice(0, 4)) !== '%PDF') return J({ error: 'The file must be a PDF.' }, 400)
  const p = pathOf(code)
  const up = await fetch(`${c.base}/storage/v1/object/member-docs/${p}`, { method: 'POST', headers: { apikey: c.key, Authorization: `Bearer ${c.key}`, 'Content-Type': 'application/pdf', 'x-upsert': 'true' }, body: bin })
  if (!up.ok) return J({ error: 'Could not save the documents.' }, 502)
  await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}`, { method: 'PATCH', headers: c.h, body: JSON.stringify({ docs_path: p }) })
  return J({ ok: true })
}

export async function onRequestGet({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  if (!(await adminOf(request, c))) return J({ error: 'Not allowed.' }, 403)
  const code = new URL(request.url).searchParams.get('code') || ''
  if (!CODE.test(code)) return J({ error: 'Invalid code.' }, 400)
  const s = await fetch(`${c.base}/storage/v1/object/sign/member-docs/${pathOf(code)}`, { method: 'POST', headers: c.h, body: JSON.stringify({ expiresIn: 300 }) })
  if (!s.ok) return J({ error: 'No documents found.' }, 404)
  const d = await s.json()
  return J({ url: `${c.base}/storage/v1${d.signedURL}` })
}
