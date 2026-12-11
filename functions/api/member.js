const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const SC = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5)
const T = (v, n) => String(v == null ? '' : v).trim().slice(0, n)
const DATE = v => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return null
  const d = new Date(v + 'T00:00:00Z')
  return !isNaN(d) && d.toISOString().slice(0, 10) === v ? v : null
}

function cfg(env) {
  const key = String(env.SUPABASE_SECRET_KEY || '').trim()
  if (!key) return null
  const base = String(env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co').trim().replace(/\/+$/, '')
  const h = { apikey: key, 'Content-Type': 'application/json' }
  if (key.startsWith('eyJ')) h.Authorization = `Bearer ${key}`
  return { base, h }
}

const db = (c, path, init = {}) => fetch(`${c.base}/rest/v1/${path}`, { ...init, headers: { ...c.h, ...(init.headers || {}) }, signal: AbortSignal.timeout(15000) })

async function handlePost({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.', detail: 'SUPABASE_SECRET_KEY is missing' }, 500)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  if (!b || b.hp) return J({ error: 'Invalid request.' }, 400)
  const country_code = T(b.country_code, 3).toUpperCase()
  const row = {
    full_name: T(b.full_name, 80).replace(/\s+/g, ' '),
    gender: T(b.gender, 10) || null,
    dob: DATE(b.dob),
    phone: T(b.phone, 20),
    email: T(b.email, 120).toLowerCase(),
    address: T(b.address, 250),
    country: T(b.country, 60),
    country_code,
    state: T(b.state, 60),
    state_code: SC(b.state || '').length >= 3 ? SC(b.state) : country_code,
    lga: T(b.lga, 80) || null,
    position: T(b.position, 60).replace(/\s+/g, ' ') || null,
    nin: T(b.nin, 20) || null,
    voter_card: T(b.voter_card, 30) || null,
    bio: T(b.bio, 1500) || null,
    education: T(b.education, 1500) || null,
    experience: T(b.experience, 1500) || null,
    photo_url: T(b.photo_url, 300),
    share_contact: b.share_contact === true,
    share_docs: b.share_docs === true,
    mail_token: [...crypto.getRandomValues(new Uint8Array(16))].map(v => v.toString(16).padStart(2, '0')).join('')
  }
  if (row.full_name.length < 3) return J({ error: 'Please enter your full name.' }, 400)
  if (!/^[+0-9 ()-]{7,20}$/.test(row.phone)) return J({ error: 'Please enter a valid phone number.' }, 400)
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)) return J({ error: 'Please enter a valid email.' }, 400)
  if (row.address.length < 5 || !row.country || !row.state) return J({ error: 'Please complete your address.' }, 400)
  if (!/^[A-Z]{3}$/.test(row.country_code) || row.state_code.length < 3) return J({ error: 'Country or state is not valid.' }, 400)
  if (row.position && row.position.length < 2) return J({ error: 'Position is too short.' }, 400)
  if (!(row.photo_url.startsWith('https://i.imgur.com/') || row.photo_url.startsWith(`${c.base}/storage/v1/object/public/member-photos/`))) return J({ error: 'Please add a passport photo.' }, 400)
  const now = new Date(), end = new Date(now)
  end.setUTCFullYear(end.getUTCFullYear() + 2)
  Object.assign(row, { status: 'active', approved_at: now.toISOString(), valid_until: end.toISOString().slice(0, 10) })
  const r = await db(c, 'members?select=id,code,status', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(row) })
  const tx = await r.text()
  if (!r.ok) {
    console.error('member insert failed', r.status, tx.slice(0, 300))
    if (tx.includes('member_positions_unique')) return J({ error: 'This position is already taken in your state. Choose another or leave it empty.' }, 409)
    return J({ error: 'Could not save. Please try again.', detail: `${r.status} ${tx.slice(0, 200)}` }, 500)
  }
  const m = JSON.parse(tx)[0]
  return J({ id: m.id, code: m.code, status: m.status, token: row.mail_token })
}

async function handleGet({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.', detail: 'SUPABASE_SECRET_KEY is missing' }, 500)
  const q = new URL(request.url).searchParams
  if (q.has('check')) {
    const t = await db(c, 'members?select=id&limit=1')
    return t.ok ? J({ ok: true }) : J({ ok: false, status: t.status, detail: (await t.text()).slice(0, 200) }, 500)
  }
  const code = q.get('code') || ''
  if (!/^LPFHRA\/\d{4,}\/[A-Z]{2,5}\/[A-Z]{3}$/.test(code)) return J({ error: 'Invalid code.' }, 400)
  const r = await db(c, `members?code=eq.${encodeURIComponent(code)}&select=code,full_name,position,photo_url,country,state,status,valid_until&limit=1`)
  if (!r.ok) return J({ error: 'Lookup failed.' }, 500)
  const rows = await r.json()
  return rows.length ? J(rows[0]) : J({ error: 'Not found.' }, 404)
}

async function handlePatch({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  const code = String(b.code || '')
  if (!/^LPFHRA\/\d{4,}\/[A-Z]{2,5}\/[A-Z]{3}$/.test(code)) return J({ error: 'Invalid code.' }, 400)
  const row = { full_name: T(b.full_name, 80).replace(/\s+/g, ' '), phone: T(b.phone, 20), address: T(b.address, 250) }
  if (row.full_name.length < 3 || row.address.length < 5 || !/^[+0-9 ()-]{7,20}$/.test(row.phone)) return J({ error: 'Check your name, phone and address.' }, 400)
  const photo = T(b.photo_url, 300)
  if (photo) {
    if (!(photo.startsWith('https://i.imgur.com/') || photo.startsWith(`${c.base}/storage/v1/object/public/member-photos/`))) return J({ error: 'Photo is not valid.' }, 400)
    row.photo_url = photo
  }
  const r = await db(c, `members?code=eq.${encodeURIComponent(code)}&select=full_name,phone,address,photo_url`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(row) })
  if (!r.ok) return J({ error: 'Could not save the change.' }, 500)
  const rows = await r.json()
  return rows.length ? J(rows[0]) : J({ error: 'Member not found.' }, 409)
}

async function isAdmin(request, c, env) {
  const t = (request.headers.get('Authorization') || '').replace(/^Bearer /, '')
  if (!t) return false
  const u = await fetch(`${c.base}/auth/v1/user`, { headers: { apikey: String(env.SUPABASE_SECRET_KEY).trim(), Authorization: `Bearer ${t}` } })
  if (!u.ok) return false
  const em = String((await u.json()).email || '').toLowerCase()
  if (!em) return false
  const r = await db(c, `admins?email=eq.${encodeURIComponent(em)}&select=email`)
  return r.ok && (await r.json()).length > 0
}

const adminOnly = fn => async ctx => {
  const c = cfg(ctx.env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  if (!(await isAdmin(ctx.request, c, ctx.env))) return J({ error: 'Only an LPFHRA admin can do this. Please log in again.' }, 403)
  return fn(ctx)
}

const safe = fn => async ctx => {
  try { return await fn(ctx) } catch (e) { return J({ error: 'Server error. Please try again.', detail: String(e && e.message || e).slice(0, 160) }, 500) }
}

export const onRequestPost = safe(adminOnly(handlePost))
export const onRequestGet = safe(handleGet)
export const onRequestPatch = safe(adminOnly(handlePatch))
