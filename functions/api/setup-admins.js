const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export async function onRequestPost({ request, env }) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY, sk = env.SETUP_KEY
  if (!key || !sk) return J({ error: 'Set SUPABASE_SECRET_KEY and SETUP_KEY in Cloudflare first.' }, 500)
  if (request.headers.get('x-setup-key') !== sk) return J({ error: 'Wrong setup key.' }, 403)

  let b
  try { b = await request.json() } catch (e) { return J({ error: 'Invalid request.' }, 400) }
  const name = String(b.name || '').trim()
  const email = String(b.email || '').trim().toLowerCase()
  const password = String(b.password || '')
  const confirm = String(b.confirm || '')

  if (!name) return J({ error: 'Enter your full name.' }, 400)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return J({ error: 'Enter a valid email.' }, 400)
  if (password.length < 8) return J({ error: 'Password must be at least 8 characters.' }, 400)
  if (password !== confirm) return J({ error: 'Passwords do not match.' }, 400)

  const h = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

  // 1. Make sure the email is in the admins table
  const chk = await fetch(`${base}/rest/v1/admins?select=email&email=eq.${encodeURIComponent(email)}`, { headers: h })
  if (!chk.ok) return J({ error: 'Run supabase.sql first.' }, 500)
  const found = await chk.json()
  if (!found.length) {
    const ins = await fetch(`${base}/rest/v1/admins`, { method: 'POST', headers: { ...h, Prefer: 'return=minimal' }, body: JSON.stringify({ email }) })
    if (!ins.ok) return J({ error: 'Could not add admin to the database.' }, 500)
  }

  // 2. Create the login account
  const r = await fetch(`${base}/auth/v1/admin/users`, {
    method: 'POST', headers: h,
    body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { full_name: name } })
  })
  if (r.ok) return J({ ok: true, message: 'Account created. You can now log in.' })

  // 3. Account already exists: update its password
  const l = await fetch(`${base}/auth/v1/admin/users?page=1&per_page=1000`, { headers: h })
  const u = l.ok ? ((await l.json()).users || []).find(x => (x.email || '').toLowerCase() === email) : null
  if (!u) return J({ error: 'Could not create the account.' }, 500)
  const p = await fetch(`${base}/auth/v1/admin/users/${u.id}`, {
    method: 'PUT', headers: h,
    body: JSON.stringify({ password, email_confirm: true, user_metadata: { full_name: name } })
  })
  if (!p.ok) return J({ error: 'Could not update the account.' }, 500)
  return J({ ok: true, message: 'Account already existed. Password updated. You can now log in.' })
}
