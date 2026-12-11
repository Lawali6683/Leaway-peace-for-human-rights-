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

export const onRequestPost = admin(async (request, c) => {
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  const img = String(b.image || '')
  if (!img.startsWith('/9j/') || img.length > 1300000 || !/^[A-Za-z0-9+/=]+$/.test(img)) return J({ error: 'The photo is not valid or is too large.' }, 400)
  const name = [...crypto.getRandomValues(new Uint8Array(12))].map(v => v.toString(16).padStart(2, '0')).join('') + '.jpg'
  const bin = Uint8Array.from(atob(img), ch => ch.charCodeAt(0))
  const r = await fetch(`${c.base}/storage/v1/object/member-photos/${name}`, { method: 'POST', headers: { ...c.auth, 'Content-Type': 'image/jpeg' }, body: bin })
  if (!r.ok) {
    console.error('photo upload failed', r.status, (await r.text()).slice(0, 300))
    return J({ error: 'Could not save the photo.' }, 500)
  }
  return J({ url: `${c.base}/storage/v1/object/public/member-photos/${name}` })
})
