const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const T = (v, n) => String(v == null ? '' : v).trim().slice(0, n)
const CODE = /^LPFHRA\/\d{4,}\/[A-Z]{3,5}\/[A-Z]{3}$/
const UUID = /^[0-9a-f-]{36}$/
const B64 = /^[A-Za-z0-9+/=]+$/

function cfg(env) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY
  if (!key) return null
  return { base, key, h: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } }
}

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

async function cleanup(c) {
  try {
    const cut = new Date(Date.now() - 14 * 864e5).toISOString()
    const r = await fetch(`${c.base}/rest/v1/reports?created_at=lt.${cut}&select=id,files&limit=50`, { headers: c.h })
    if (!r.ok) return
    const rows = await r.json()
    if (!rows.length) return
    const paths = rows.flatMap(x => x.files || [])
    if (paths.length) await fetch(`${c.base}/storage/v1/object/report-files`, { method: 'DELETE', headers: c.h, body: JSON.stringify({ prefixes: paths }) })
    await fetch(`${c.base}/rest/v1/reports?id=in.(${rows.map(x => x.id).join(',')})`, { method: 'DELETE', headers: c.h })
  } catch { }
}

async function memberOf(b, c) {
  const code = String(b.code || ''), email = String(b.email || '').trim().toLowerCase()
  if (!CODE.test(code) || !email) return { err: 'Please enter your ID code and email.', s: 400 }
  const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=id,full_name,email,status,country,country_code&limit=1`, { headers: c.h })
  const rows = r.ok ? await r.json() : []
  if (!rows.length || rows[0].email.toLowerCase() !== email) return { err: 'The ID code and email do not match.', s: 403 }
  if (rows[0].status !== 'active') return { err: 'Your membership is not confirmed yet. Please wait for LPFHRA to confirm it.', s: 403 }
  return { m: rows[0], code }
}

const mine = async (c, code) => {
  const r = await fetch(`${c.base}/rest/v1/reports?member_code=eq.${encodeURIComponent(code)}&select=id,kind,title,country_code,status,created_at&order=created_at.desc&limit=100`, { headers: c.h })
  return r.ok ? r.json() : []
}

export async function onRequestPost({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  await cleanup(c)
  const a = await memberOf(b, c)
  if (a.err) return J({ error: a.err }, a.s)
  if (b.action === 'login') return J({ name: a.m.full_name, country: a.m.country, country_code: a.m.country_code, reports: await mine(c, a.code) })
  if (b.action === 'list') return J({ reports: await mine(c, a.code) })
  if (b.action !== 'send') return J({ error: 'Unknown action.' }, 400)

  const row = { member_id: a.m.id, member_code: a.code, member_name: a.m.full_name, country_code: T(b.country_code, 3).toUpperCase(), kind: T(b.kind, 10), title: T(b.title, 150), body: T(b.body, 4000) || null, video_url: T(b.video_url, 300) || null }
  if (!/^[A-Z]{3}$/.test(row.country_code) || !['case', 'health', 'safety', 'other'].includes(row.kind)) return J({ error: 'Choose a country and a type.' }, 400)
  if (row.title.length < 3) return J({ error: 'Please add a title.' }, 400)
  if (row.video_url && !/^https:\/\/[^\s]+$/.test(row.video_url)) return J({ error: 'The video link must start with https://' }, 400)
  const images = Array.isArray(b.images) ? b.images.slice(0, 6) : []
  const pdf = typeof b.pdf === 'string' ? b.pdf : ''
  let total = pdf.length
  for (const i of images) { total += String(i).length; if (typeof i !== 'string' || !i.startsWith('/9j/') || !B64.test(i) || i.length > 2000000) return J({ error: 'One of the photos is not valid or is too large.' }, 400) }
  if (pdf && (!B64.test(pdf) || pdf.length > 4000000)) return J({ error: 'The PDF is not valid or is too large.' }, 400)
  if (total > 9000000) return J({ error: 'The files are too large. Send fewer photos.' }, 400)
  if (!row.body && !images.length && !pdf && !row.video_url) return J({ error: 'Please write the details or add a photo, PDF or video link.' }, 400)

  const ins = await fetch(`${c.base}/rest/v1/reports`, { method: 'POST', headers: { ...c.h, Prefer: 'return=representation' }, body: JSON.stringify(row) })
  if (!ins.ok) return J({ error: 'Could not save the report.' }, 502)
  const id = (await ins.json())[0].id
  const files = []
  const put = async (name, b64, type) => {
    const bin = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0))
    const p = `${id}/${name}`
    const r = await fetch(`${c.base}/storage/v1/object/report-files/${p}`, { method: 'POST', headers: { apikey: c.key, Authorization: `Bearer ${c.key}`, 'Content-Type': type, 'x-upsert': 'true' }, body: bin })
    if (!r.ok) throw new Error('upload')
    files.push(p)
  }
  try {
    for (let i = 0; i < images.length; i++) await put(`${i + 1}.jpg`, images[i], 'image/jpeg')
    if (pdf) {
      if (atob(pdf.slice(0, 8)).slice(0, 4) !== '%PDF') throw new Error('pdf')
      await put('document.pdf', pdf, 'application/pdf')
    }
    if (files.length) await fetch(`${c.base}/rest/v1/reports?id=eq.${id}`, { method: 'PATCH', headers: c.h, body: JSON.stringify({ files }) })
  } catch {
    await fetch(`${c.base}/rest/v1/reports?id=eq.${id}`, { method: 'DELETE', headers: c.h })
    return J({ error: 'The files could not be saved. Please try again.' }, 502)
  }
  return J({ ok: true })
}

export async function onRequestGet({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  if (!(await adminOf(request, c))) return J({ error: 'Not allowed.' }, 403)
  const id = new URL(request.url).searchParams.get('id') || ''
  if (!UUID.test(id)) return J({ error: 'Invalid id.' }, 400)
  const r = await fetch(`${c.base}/rest/v1/reports?id=eq.${id}&select=files&limit=1`, { headers: c.h })
  const rows = r.ok ? await r.json() : []
  if (!rows.length) return J({ error: 'Not found.' }, 404)
  const urls = []
  for (const p of rows[0].files || []) {
    const s = await fetch(`${c.base}/storage/v1/object/sign/report-files/${p}`, { method: 'POST', headers: c.h, body: JSON.stringify({ expiresIn: 600 }) })
    if (s.ok) urls.push({ name: p.split('/').pop(), url: `${c.base}/storage/v1${(await s.json()).signedURL}` })
  }
  return J({ files: urls })
}

export async function onRequestDelete({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  if (!(await adminOf(request, c))) return J({ error: 'Not allowed.' }, 403)
  const id = new URL(request.url).searchParams.get('id') || ''
  if (!UUID.test(id)) return J({ error: 'Invalid id.' }, 400)
  const r = await fetch(`${c.base}/rest/v1/reports?id=eq.${id}&select=files&limit=1`, { headers: c.h })
  const rows = r.ok ? await r.json() : []
  if (rows.length && (rows[0].files || []).length) await fetch(`${c.base}/storage/v1/object/report-files`, { method: 'DELETE', headers: c.h, body: JSON.stringify({ prefixes: rows[0].files }) })
  const d = await fetch(`${c.base}/rest/v1/reports?id=eq.${id}`, { method: 'DELETE', headers: c.h })
  return d.ok ? J({ ok: true }) : J({ error: 'Could not delete.' }, 502)
}
