const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const SC = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5)
const T = (v, n) => String(v == null ? '' : v).trim().slice(0, n)

function cfg(env) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY
  if (!key) return null
  return { base, h: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } }
}

async function handlePost({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  if (b.hp) return J({ error: 'Invalid request.' }, 400)
  const row = {
    full_name: T(b.full_name, 80).replace(/\s+/g, ' '),
    gender: T(b.gender, 10) || null,
    dob: /^\d{4}-\d{2}-\d{2}$/.test(b.dob || '') ? b.dob : null,
    phone: T(b.phone, 20),
    email: T(b.email, 120).toLowerCase(),
    address: T(b.address, 250),
    country: T(b.country, 60),
    country_code: T(b.country_code, 3).toUpperCase(),
    state: T(b.state, 60),
    state_code: SC(b.state).length >= 3 ? SC(b.state) : T(b.country_code, 3).toUpperCase(),
    lga: T(b.lga, 80) || null,
    position: T(b.position, 60) || null,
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
  if (!(row.photo_url.startsWith('https://i.imgur.com/') || row.photo_url.startsWith(`${c.base}/storage/v1/object/public/member-photos/`))) return J({ error: 'Please add a passport photo.' }, 400)
  const OPT = ['education', 'experience', 'share_docs', 'share_contact', 'mail_token', 'lga', 'nin', 'voter_card', 'bio', 'gender', 'dob']
  let r, tx = ''
  for (let i = 0; i < 6; i++) {
    r = await fetch(`${c.base}/rest/v1/members`, { method: 'POST', headers: { ...c.h, Prefer: 'return=representation' }, body: JSON.stringify(row) })
    if (r.ok) break
    tx = await r.text()
    if (r.status === 409 || tx.includes('already taken')) return J({ error: 'This position is already taken in your state. Choose another or leave it empty.' }, 409)
    const m = tx.match(/'([a-z_]+)' column/)
    if (m && OPT.includes(m[1]) && m[1] in row) { delete row[m[1]]; continue }
    break
  }
  if (!r.ok) {
    console.error('member insert failed', r.status, tx.slice(0, 300))
    return J({ error: 'Could not save. Please try again.', detail: tx.slice(0, 160) }, 502)
  }
  const rows = await r.json()
  return J({ code: rows[0].code, status: rows[0].status, token: row.mail_token })
}

export async function onRequestPost(ctx) {
  try { return await handlePost(ctx) } catch (e) { return J({ error: 'Server error. Please try again.', detail: String(e && e.message || e).slice(0, 160) }, 500) }
}

export async function onRequestGet({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  const code = new URL(request.url).searchParams.get('code') || ''
  if (!/^LPFHRA\/\d{4,}\/[A-Z]{3,5}\/[A-Z]{3}$/.test(code)) return J({ error: 'Invalid code.' }, 400)
  const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=code,full_name,position,photo_url,country,state,status,valid_until&limit=1`, { headers: c.h })
  if (!r.ok) return J({ error: 'Lookup failed.' }, 502)
  const rows = await r.json()
  if (!rows.length) return J({ error: 'Not found.' }, 404)
  return J(rows[0])
}
