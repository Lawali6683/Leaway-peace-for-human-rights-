const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const CODE = /^LPFHRA\/\d{4,}\/[A-Z]{2,5}\/[A-Z]{3}$/
const wait = ms => new Promise(r => setTimeout(r, ms))
const text = s => esc(s).replace(/\n/g, '<br>')

function cfg(env) {
  const key = String(env.SUPABASE_SECRET_KEY || '').trim()
  if (!key || !env.RESEND_API_KEY) return null
  const base = String(env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co').trim().replace(/\/+$/, '')
  const h = { apikey: key, 'Content-Type': 'application/json' }
  if (key.startsWith('eyJ')) h.Authorization = `Bearer ${key}`
  return { base, key, h, rk: env.RESEND_API_KEY, from: env.RESEND_FROM || 'LPFHRA <noreply@leadwayhumanrights.com.ng>' }
}

const wrap = (name, body) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#13201a"><h2 style="color:#0b4a2e">Leadway Peace Foundation for Human Rights Aid International</h2><p>Dear ${esc(name)},</p>${body}<hr><p style="font-size:12px;color:#5a665f">LPFHRA | CAC 7373969 | Justice \u2022 Peace \u2022 Human Rights for All</p></div>`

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

const send = (c, body, path = 'emails') => fetch(`https://api.resend.com/${path}`, { method: 'POST', headers: { Authorization: `Bearer ${c.rk}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
const result = async r => {
  if (r.ok) return J({ ok: true })
  console.error('resend failed', r.status, (await r.text()).slice(0, 300))
  return J({ error: 'The email could not be sent.' }, 500)
}

async function member(c, code) {
  const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=full_name,email,position&limit=1`, { headers: c.h })
  return r.ok ? (await r.json())[0] : null
}

function about(name) {
  if (/ID-CARD/i.test(name)) return ['ID Card', 'Your official LPFHRA member ID card is attached. Carry it when on Foundation duty. Anyone can verify it with the QR code. It gives no police, judicial or government powers.']
  if (/CERTIFICATE/i.test(name)) return ['Certificate', 'Congratulations. Your LPFHRA certificate is attached. Please keep it safe.']
  if (/AGREEMENT/i.test(name)) return ['Membership Agreement', 'Your membership agreement is attached. Please read it carefully, sign it and keep a copy.']
  return ['Document', 'Your LPFHRA document is attached.']
}

async function sendDocs(c, m, code, files, note) {
  let failed = 0
  for (const [i, f] of files.entries()) {
    if (i) await wait(700)
    const [title, info] = about(f.name)
    const r = await send(c, { from: c.from, to: [m.email], subject: `LPFHRA ${title}: ${m.full_name}`, html: wrap(m.full_name, `${note ? `<p>${text(note)}</p>` : ''}<p>${info}</p><p>Your member code is <b>${esc(code)}</b>.</p>`), attachments: [{ filename: f.name, content: f.content }] })
    if (!r.ok) { failed++; console.error('resend failed', r.status, (await r.text()).slice(0, 300)) }
  }
  return failed ? J({ error: `${failed} of ${files.length} emails could not be sent.` }, 500) : J({ ok: true })
}

async function handle({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  if (!(await adminOf(request, c))) return J({ error: 'Not allowed.' }, 403)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  const subject = String(b.subject || '').trim().slice(0, 150), msg = String(b.message || '').trim()

  if (b.action === 'broadcast') {
    if (subject.length < 3 || msg.length < 3) return J({ error: 'Add a subject and a message.' }, 400)
    const q = b.activeOnly === false ? '' : '&status=eq.active'
    const r = await fetch(`${c.base}/rest/v1/members?select=email,full_name${q}&limit=2000`, { headers: c.h })
    const rows = r.ok ? await r.json() : []
    if (!rows.length) return J({ error: 'No members to send to.' }, 404)
    let sent = 0
    for (let i = 0; i < rows.length; i += 100) {
      const part = rows.slice(i, i + 100).map(m => ({ from: c.from, to: [m.email], subject, html: wrap(m.full_name, `<p>${text(msg.slice(0, 5000))}</p>`) }))
      if ((await send(c, part, 'emails/batch')).ok) sent += part.length
      if (i + 100 < rows.length) await wait(700)
    }
    return J({ ok: true, sent, total: rows.length })
  }

  if (!['docs', 'adminDocs', 'notify', 'position'].includes(b.action)) return J({ error: 'Unknown action.' }, 400)
  const code = String(b.code || '')
  if (!CODE.test(code)) return J({ error: 'Invalid code.' }, 400)
  const m = await member(c, code)
  if (!m) return J({ error: 'Member not found.' }, 404)

  if (b.action === 'docs' || b.action === 'adminDocs') {
    const files = Array.isArray(b.files) ? b.files.slice(0, 3) : []
    if (!files.length || files.some(f => !/^[\w .-]{1,120}\.pdf$/.test(f.name || '') || typeof f.content !== 'string' || f.content.length > 4000000)) return J({ error: 'Invalid files.' }, 400)
    const note = String(b.note || '').slice(0, 500) || (b.action === 'adminDocs' || b.update === true ? 'Your details have been updated. Please use this new copy.' : '')
    return sendDocs(c, m, code, files, note)
  }

  if (b.action === 'notify') {
    if (subject.length < 3 || msg.length < 3) return J({ error: 'Add the member code, a subject and a message.' }, 400)
    return result(await send(c, { from: c.from, to: [m.email], subject, html: wrap(m.full_name, `<p>${text(msg.slice(0, 3000))}</p>`) }))
  }

  const link = `${new URL(request.url).origin}/id?code=${encodeURIComponent(code)}`
  const pos = m.position ? `Your position is now: <b>${esc(m.position)}</b>.` : 'Your position has been removed. You remain a member.'
  return result(await send(c, { from: c.from, to: [m.email], subject: 'Your LPFHRA position has been updated', html: wrap(m.full_name, `<p>${pos}</p><p>Open your updated documents here:</p><p><a href="${esc(link)}">${esc(link)}</a></p>`) }))
}

export async function onRequestPost(ctx) {
  try { return await handle(ctx) } catch (e) { console.error(e); return J({ error: 'Server error. Please try again.' }, 500) }
}
