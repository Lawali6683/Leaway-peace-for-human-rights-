const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const T = (v, n) => String(v == null ? '' : v).trim().slice(0, n)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

function cfg(env) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY
  if (!key) return null
  return { base, h: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } }
}

function mkToken() {
  const b = new Uint8Array(24)
  crypto.getRandomValues(b)
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function onRequestPost({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  if (b.hp) return J({ error: 'Invalid request.' }, 400)
  const row = {
    name: T(b.name, 100).replace(/\s+/g, ' '),
    email: T(b.email, 120).toLowerCase(),
    phone: T(b.phone, 25) || null,
    country: T(b.country, 60) || null,
    type: b.type === 'organisation' ? 'organisation' : 'individual',
    message: T(b.message, 1500) || null,
    token: mkToken()
  }
  if (row.name.length < 2) return J({ error: 'Please enter your name.' }, 400)
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)) return J({ error: 'Please enter a valid email.' }, 400)
  if (row.phone && !/^[+0-9 ()-]{7,25}$/.test(row.phone)) return J({ error: 'Please enter a valid phone number.' }, 400)
  const r = await fetch(`${c.base}/rest/v1/donors`, { method: 'POST', headers: c.h, body: JSON.stringify(row) })
  if (!r.ok) return J({ error: 'Could not save. Please try again.' }, 502)
  if (env.RESEND_API_KEY) {
    const link = `${new URL(request.url).origin}/donor-view?t=${row.token}`
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: env.RESEND_FROM || 'LPFHRA <noreply@leadwayhumanrights.com.ng>', to: [row.email], subject: 'Your LPFHRA donor link', html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto"><h2 style="color:#0b4a2e">Thank you, ${esc(row.name)}</h2><p>Use this private link to see what you have given and how it was used:</p><p><a href="${esc(link)}">${esc(link)}</a></p><p>Please keep it private. Anyone with this link can see your gifts.</p><hr><p style="font-size:12px;color:#5a665f">Leadway Peace Foundation for Human Rights Aid International | CAC 7373969</p></div>` })
      })
    } catch { }
  }
  return J({ token: row.token })
}

export async function onRequestGet({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  const t = new URL(request.url).searchParams.get('t') || ''
  if (!/^[A-Za-z0-9_-]{32}$/.test(t)) return J({ error: 'Invalid link.' }, 400)
  const get = async p => { const r = await fetch(`${c.base}/rest/v1/${p}`, { headers: c.h }); return r.ok ? r.json() : null }
  const d = await get(`donors?token=eq.${t}&select=id,name,created_at&limit=1`)
  if (!d) return J({ error: 'Could not load.' }, 502)
  if (!d.length) return J({ error: 'This link is not valid.' }, 404)
  const dn = await get(`donations?donor_id=eq.${d[0].id}&select=id,item,unit,quantity,note,created_at&order=created_at.desc`) || []
  const ds = dn.length ? await get(`distributions?donation_id=in.(${dn.map(x => x.id).join(',')})&select=id,donation_id,quantity,note,images,video_id,created_at&order=created_at.desc`) || [] : []
  const accounts = await get('accounts?select=label,details&order=sort.asc,created_at.asc') || []
  const donations = dn.map(x => {
    const dist = ds.filter(y => y.donation_id === x.id)
    const used = dist.reduce((a, y) => a + Number(y.quantity), 0)
    return { ...x, used, remaining: Number(x.quantity) - used, distributions: dist }
  })
  return J({ name: d[0].name, since: d[0].created_at, donations, accounts })
}
