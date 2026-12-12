const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

function cfg(env) {
  const key = String(env.SUPABASE_SECRET_KEY || '').trim()
  if (!key) return null
  const base = String(env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co').trim().replace(/\/+$/, '')
  const auth = key.startsWith('eyJ') ? { apikey: key, Authorization: `Bearer ${key}` } : { apikey: key }
  return { base, key, auth, h: { ...auth, 'Content-Type': 'application/json' } }
}

async function adminOf(request, c) {
  const t = (request.headers.get('Authorization') || '').replace(/^Bearer /, '')
  if (!t) return false
  const u = await fetch(`${c.base}/auth/v1/user`, { headers: { apikey: c.key, Authorization: `Bearer ${t}` } })
  if (!u.ok) return false
  const em = String((await u.json()).email || '').toLowerCase()
  if (!em) return false
  const r = await fetch(`${c.base}/rest/v1/admins?email=eq.${encodeURIComponent(em)}&select=email`, { headers: c.h })
  return r.ok && (await r.json()).length > 0
}

const admin = fn => async ({ request, env }) => {
  try {
    const c = cfg(env)
    if (!c) return J({ error: 'Server is not configured.' }, 500)
    if (!(await adminOf(request, c))) return J({ error: 'Not allowed. Please log in as admin.' }, 403)
    return await fn(request, c)
  } catch (e) {
    console.error(e)
    return J({ error: 'Server error. Please try again.' }, 500)
  }
}

const CODE = /^LPFHRA\/\d{4,}\/[A-Z]{2,5}\/[A-Z]{3}$/

export const onRequestPost = admin(async (request, c) => {
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  const code = String(b.code || '')
  const files = Array.isArray(b.files) ? b.files.slice(0, 3) : []
  if (!CODE.test(code) || !files.length || files.some(f => !/^[\w .-]{1,120}\.pdf$/.test(f.name || '') || typeof f.content !== 'string' || f.content.length > 4000000 || !/^[A-Za-z0-9+/=]+$/.test(f.content))) return J({ error: 'Invalid data.' }, 400)
  const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=email&limit=1`, { headers: c.h })
  const m = r.ok ? (await r.json())[0] : null
  if (!m) return J({ error: 'Member not found.' }, 404)
  const dir = 'shared/' + code.replace(/\//g, '_')
  const links = []
  for (const f of files) {
    const path = `${dir}/${f.name}`
    const bin = Uint8Array.from(atob(f.content), ch => ch.charCodeAt(0))
    const up = await fetch(`${c.base}/storage/v1/object/member-docs/${path}`, { method: 'POST', headers: { ...c.auth, 'Content-Type': 'application/pdf', 'x-upsert': 'true' }, body: bin })
    if (!up.ok) {
      console.error('links upload failed', up.status, (await up.text()).slice(0, 300))
      return J({ error: 'Could not prepare the download links.' }, 500)
    }
    const s = await fetch(`${c.base}/storage/v1/object/sign/member-docs/${path}`, { method: 'POST', headers: c.h, body: JSON.stringify({ expiresIn: 604800 }) })
    if (!s.ok) return J({ error: 'Could not prepare the download links.' }, 500)
    links.push({ name: f.name, url: `${c.base}/storage/v1${(await s.json()).signedURL}` })
  }
  return J({ email: m.email, links })
})
