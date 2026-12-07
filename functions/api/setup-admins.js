const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

const errText = async (r) => {
  let t = ''
  try { t = await r.text() } catch (e) { return 'HTTP ' + r.status }
  try {
    const j = JSON.parse(t)
    return j.msg || j.message || j.error_description || j.error || j.hint || t || 'HTTP ' + r.status
  } catch (e) {
    return t || 'HTTP ' + r.status
  }
}

export async function onRequestPost({ request, env }) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY
  if (!key) return J({ error: 'SUPABASE_SECRET_KEY is not set in Cloudflare.' }, 500)

  let b
  try { b = await request.json() } catch (e) { return J({ error: 'Invalid request body.' }, 400) }

  const name = String(b.name || '').trim()
  const email = String(b.email || '').trim().toLowerCase()
  const password = String(b.password || '')
  const confirm = String(b.confirm || '')

  if (!name) return J({ error: 'Enter your full name.' }, 400)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return J({ error: 'Enter a valid email.' }, 400)
  if (password.length < 8) return J({ error: 'Password must be at least 8 characters.' }, 400)
  if (password !== confirm) return J({ error: 'Passwords do not match.' }, 400)

  const h = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

  try {
    const chk = await fetch(`${base}/rest/v1/admins?select=email&email=eq.${encodeURIComponent(email)}`, { headers: h })
    if (!chk.ok) return J({ error: 'Could not read admins table: ' + await errText(chk) }, 500)
    const found = await chk.json()

    if (!found.length) {
      const ins = await fetch(`${base}/rest/v1/admins`, { method: 'POST', headers: { ...h, Prefer: 'return=minimal' }, body: JSON.stringify({ email }) })
      if (!ins.ok) return J({ error: 'Could not add admin to the admins table: ' + await errText(ins) }, 500)
    }

    const r = await fetch(`${base}/auth/v1/admin/users`, {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { full_name: name } })
    })
    if (r.ok) return J({ ok: true, message: 'Account created. You can now log in.' })

    const createErr = await errText(r)
    if (!(r.status === 422 || /already|registered|exists/i.test(createErr))) {
      return J({ error: 'Could not create the account: ' + createErr }, 500)
    }

    const l = await fetch(`${base}/auth/v1/admin/users?page=1&per_page=1000`, { headers: h })
    if (!l.ok) return J({ error: 'Account exists but could not be looked up: ' + await errText(l) }, 500)
    const u = ((await l.json()).users || []).find(x => (x.email || '').toLowerCase() === email)
    if (!u) return J({ error: 'Could not create the account: ' + createErr }, 500)

    const p = await fetch(`${base}/auth/v1/admin/users/${u.id}`, {
      method: 'PUT',
      headers: h,
      body: JSON.stringify({ password, email_confirm: true, user_metadata: { full_name: name } })
    })
    if (!p.ok) return J({ error: 'Could not update the existing account: ' + await errText(p) }, 500)
    return J({ ok: true, message: 'Account already existed. Password updated. You can now log in.' })
  } catch (e) {
    return J({ error: 'Server error: ' + (e && e.message ? e.message : String(e)) }, 500)
  }
}
