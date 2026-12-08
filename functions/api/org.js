const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const te = new TextEncoder()

const mkCode = () => { const b = new Uint8Array(12); crypto.getRandomValues(b); const s = [...b].map(v => AL[v % AL.length]).join(''); return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}` }
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

async function sign(env, p) {
  const k = await crypto.subtle.importKey('raw', te.encode(env.ORG_SECRET || env.SUPABASE_SECRET_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return b64u(await crypto.subtle.sign('HMAC', k, te.encode(p)))
}
async function mkToken(env, id) { const p = id + '.' + (Date.now() + 2 * 3600e3); return p + '.' + await sign(env, p) }
async function orgOf(env, t) {
  const a = String(t || '').split('.')
  if (a.length !== 3 || !/^[0-9a-f-]{36}$/.test(a[0])) return null
  if ((await sign(env, a[0] + '.' + a[1])) !== a[2] || +a[1] < Date.now()) return null
  return a[0]
}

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
  const code = String(b.code || '').toUpperCase().replace(/\s/g, '')
  if (!/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(code)) return J({ error: 'This code is not valid or has already been used.' }, 403)
  const r = await fetch(`${c.base}/rest/v1/orgs?current_code=eq.${code}&select=id,name,uses&limit=1`, { headers: c.h })
  const rows = r.ok ? await r.json() : []
  if (!rows.length) return J({ error: 'This code is not valid or has already been used.' }, 403)
  const u = await fetch(`${c.base}/rest/v1/orgs?id=eq.${rows[0].id}&current_code=eq.${code}`, { method: 'PATCH', headers: { ...c.h, Prefer: 'return=representation' }, body: JSON.stringify({ current_code: mkCode(), uses: rows[0].uses + 1, last_used_at: new Date().toISOString() }) })
  const done = u.ok ? await u.json() : []
  if (!done.length) return J({ error: 'This code is not valid or has already been used.' }, 403)
  return J({ token: await mkToken(env, rows[0].id), name: rows[0].name })
}

export async function onRequestGet({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  const id = await orgOf(env, (request.headers.get('Authorization') || '').replace(/^Bearer /, ''))
  if (!id) return J({ error: 'Your session has ended.' }, 401)
  const o = await fetch(`${c.base}/rest/v1/orgs?id=eq.${id}&select=id,name&limit=1`, { headers: c.h })
  const orgRow = o.ok ? await o.json() : []
  if (!orgRow.length) return J({ error: 'Your session has ended.' }, 401)
  const log = (action, target) => fetch(`${c.base}/rest/v1/org_access_log`, { method: 'POST', headers: c.h, body: JSON.stringify({ org_id: id, org_name: orgRow[0].name, action, target: String(target || '').slice(0, 120) }) }).catch(() => { })
  const get = async p => { const r = await fetch(`${c.base}/rest/v1/${p}`, { headers: c.h }); return r.ok ? r.json() : [] }
  const u = new URL(request.url), type = u.searchParams.get('type'), q = (u.searchParams.get('q') || '').trim().toLowerCase().slice(0, 60)
  const cnt = (arr, f) => arr.reduce((m, x) => { const k = f(x); m[k] = (m[k] || 0) + 1; return m }, {})

  if (type === 'members' && u.searchParams.get('list')) {
    const cc = (u.searchParams.get('country') || '').toUpperCase(), st = (u.searchParams.get('state') || '').slice(0, 60)
    const off = Math.max(0, parseInt(u.searchParams.get('offset')) || 0)
    let p = `members?select=full_name,code,position,country,country_code,state,photo_url,created_at,email,phone,share_contact&status=eq.active&order=created_at.desc&limit=31&offset=${off}`
    if (/^[A-Z]{3}$/.test(cc)) p += `&country_code=eq.${cc}`
    if (st) p += `&state=eq.${encodeURIComponent(st)}`
    const qq = q.replace(/[^\p{L}\p{N} /-]/gu, '').trim()
    if (qq) p += `&or=(full_name.ilike.*${encodeURIComponent(qq)}*,code.ilike.*${encodeURIComponent(qq)}*)`
    const rows = await get(p)
    return J({ hasMore: rows.length > 30, items: rows.slice(0, 30).map(x => ({ name: x.full_name, code: x.code, position: x.position, country: x.country, state: x.state, photo: x.photo_url, since: x.created_at, contact: x.share_contact ? { email: x.email, phone: x.phone } : null })) })
  }

  if (type === 'members') {
    const rows = await get('members?select=country,country_code,state,status&limit=20000')
    const cc = (u.searchParams.get('country') || '').toUpperCase()
    const sel = /^[A-Z]{3}$/.test(cc) ? rows.filter(x => x.country_code === cc) : rows
    const group = /^[A-Z]{3}$/.test(cc) ? x => x.state : x => x.country_code + '|' + x.country
    const items = Object.entries(cnt(sel, group)).map(([k, n]) => ({ name: /^[A-Z]{3}$/.test(cc) ? k : k.split('|')[1], code: /^[A-Z]{3}$/.test(cc) ? null : k.split('|')[0], count: n }))
      .filter(x => !q || x.name.toLowerCase().includes(q)).sort((a, b) => b.count - a.count).slice(0, 300)
    return J({ total: rows.length, byStatus: cnt(rows, x => x.status), shown: sel.length, items, level: /^[A-Z]{3}$/.test(cc) ? 'state' : 'country' })
  }

  if (type === 'directory') {
    const q = (u.searchParams.get('q') || '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 50)
    const cc = (u.searchParams.get('country') || '').toUpperCase()
    const page = Math.max(0, parseInt(u.searchParams.get('page')) || 0), size = 20
    let url = `${c.base}/rest/v1/members?select=full_name,code,position,country,state,photo_url,valid_until,share_contact,share_docs,docs_path,phone,email&status=eq.active&order=country.asc,full_name.asc&limit=${size}&offset=${page * size}`
    if (/^[A-Z]{3}$/.test(cc)) url += `&country_code=eq.${cc}`
    if (q) { const e = encodeURIComponent(q); url += `&or=(full_name.ilike.*${e}*,code.ilike.*${e}*,position.ilike.*${e}*)` }
    const r = await fetch(url, { headers: { ...c.h, Prefer: 'count=exact' } })
    if (!r.ok) return J({ error: 'Could not load.' }, 502)
    const rows = await r.json()
    const total = parseInt((r.headers.get('content-range') || '').split('/')[1]) || rows.length
    return J({ total, page, size, items: rows.map(x => ({ name: x.full_name, code: x.code, position: x.position, country: x.country, state: x.state, photo: x.photo_url, valid_until: x.valid_until, shared: x.share_contact === true, phone: x.share_contact ? x.phone : null, email: x.share_contact ? x.email : null, docs: !!(x.share_docs && x.docs_path) })) })
  }

  if (type === 'activity') {
    const posts = await get('posts?select=kind,title,people,created_at&order=created_at.desc&limit=1000')
    const fin = await get('finance?select=type,amount,title,entry_date&order=entry_date.desc&limit=2000')
    const dist = await get('distributions?select=people&people=gt.0&limit=5000')
    const people = posts.filter(x => x.kind === 'support').reduce((a, x) => a + (x.people || 0), 0) + dist.reduce((a, x) => a + (x.people || 0), 0)
    const inc = fin.filter(x => x.type === 'income').reduce((a, x) => a + Number(x.amount), 0), out = fin.filter(x => x.type === 'spending').reduce((a, x) => a + Number(x.amount), 0)
    const has = x => !q || x.title.toLowerCase().includes(q)
    return J({ posts: { total: posts.length, byKind: cnt(posts, x => x.kind) }, people, money: { income: inc, spending: out, balance: inc - out }, recentPosts: posts.filter(has).slice(0, 50).map(x => ({ title: x.title, kind: x.kind, created_at: x.created_at })), recentMoney: fin.filter(has).slice(0, 50).map(x => ({ title: x.title, type: x.type, amount: x.amount, date: x.entry_date })) })
  }

  const CODE = /^LPFHRA\/\d{4,}\/[A-Z]{3,5}\/[A-Z]{3}$/
  const logDoc = async (code, action, note) => { try { await fetch(`${c.base}/rest/v1/org_log`, { method: 'POST', headers: c.h, body: JSON.stringify({ org_id: id, member_code: code, action, note }) }) } catch { } }

  if (type === 'doc') {
    const code = u.searchParams.get('code') || ''
    if (!CODE.test(code)) return J({ error: 'Invalid code.' }, 400)
    const m = await get(`members?code=eq.${encodeURIComponent(code)}&select=share_docs,docs_path,status&limit=1`)
    if (!m.length || !m[0].share_docs || !m[0].docs_path || m[0].status !== 'active') return J({ error: 'This member has not shared documents.' }, 403)
    const s = await fetch(`${c.base}/storage/v1/object/sign/member-docs/${m[0].docs_path}`, { method: 'POST', headers: c.h, body: JSON.stringify({ expiresIn: 300 }) })
    if (!s.ok) return J({ error: 'No documents found.' }, 404)
    await logDoc(code, 'docs', null)
    return J({ url: `${c.base}/storage/v1${(await s.json()).signedURL}` })
  }
  return J({ error: 'Unknown type.' }, 400)
}
