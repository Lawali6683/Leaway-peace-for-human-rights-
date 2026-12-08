const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

function cfg(env) {
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const key = env.SUPABASE_SECRET_KEY
  if (!key || !env.RESEND_API_KEY) return null
  return { base, key, from: env.RESEND_FROM || 'LPFHRA <noreply@leadwayhumanrights.com.ng>', rk: env.RESEND_API_KEY, h: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } }
}

const wrap = body => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#13201a"><h2 style="color:#0b4a2e">Leadway Peace Foundation for Human Rights Aid International</h2>${body}<hr><p style="font-size:12px;color:#5a665f">LPFHRA | CAC 7373969 | Justice \u2022 Peace \u2022 Human Rights for All</p></div>`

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

const send = (c, body, path = 'emails') => fetch(`https://api.resend.com/${path}`, { method: 'POST', headers: { Authorization: `Bearer ${c.rk}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

export async function onRequestPost({ request, env }) {
  const c = cfg(env)
  if (!c) return J({ error: 'Server is not configured.' }, 500)
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }

  if (b.action === 'docs') {
    const code = String(b.code || ''), email = String(b.email || '').trim().toLowerCase()
    if (!/^LPFHRA\/\d{4,}\/[A-Z]{3,5}\/[A-Z]{3}$/.test(code)) return J({ error: 'Invalid code.' }, 400)
    const files = Array.isArray(b.files) ? b.files.slice(0, 3) : []
    if (!files.length || files.some(f => !/^[\w .-]{1,60}\.pdf$/.test(f.name || '') || typeof f.content !== 'string' || f.content.length > 4000000)) return J({ error: 'Invalid files.' }, 400)
    const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=full_name,email&limit=1`, { headers: c.h })
    const rows = r.ok ? await r.json() : []
    if (!rows.length || rows[0].email.toLowerCase() !== email) return J({ error: 'This email does not match the registration.' }, 403)
    const s = await send(c, { from: c.from, to: [email], subject: b.update === true ? 'Your updated LPFHRA documents' : 'Your LPFHRA member documents', html: wrap(b.update === true ? `<p>Dear ${esc(rows[0].full_name)},</p><p>Your details or position have been updated. Your new ID card and certificate are attached. Please use these new copies. Your member code is <b>${esc(code)}</b>.</p>` : `<p>Dear ${esc(rows[0].full_name)},</p><p>Your member code is <b>${esc(code)}</b>. Your ID card, certificate and agreement are attached as PDF files.</p><p>Your ID card becomes valid after LPFHRA confirms your registration.</p>`), attachments: files.map(f => ({ filename: f.name, content: f.content })) })
    return s.ok ? J({ ok: true }) : J({ error: 'The email could not be sent.' }, 502)
  }

  if (b.action === 'notify') {
    if (!(await adminOf(request, c))) return J({ error: 'Not allowed.' }, 403)
    const code = String(b.code || ''), subject = String(b.subject || '').trim().slice(0, 150), msg = String(b.message || '').trim().slice(0, 3000)
    if (!/^LPFHRA\/\d{4,}\/[A-Z]{3,5}\/[A-Z]{3}$/.test(code) || subject.length < 3 || msg.length < 3) return J({ error: 'Add the member code, a subject and a message.' }, 400)
    const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=email,full_name&limit=1`, { headers: c.h })
    const rows = r.ok ? await r.json() : []
    if (!rows.length) return J({ error: 'Member not found.' }, 404)
    const s = await send(c, { from: c.from, to: [rows[0].email], subject, html: wrap(`<p>Dear ${esc(rows[0].full_name)},</p><p>${esc(msg).replace(/\n/g, '<br>')}</p>`) })
    return s.ok ? J({ ok: true }) : J({ error: 'The email could not be sent.' }, 502)
  }

  if (b.action === 'adminDocs') {
    if (!(await adminOf(request, c))) return J({ error: 'Not allowed.' }, 403)
    const code = String(b.code || '')
    if (!/^LPFHRA\/\d{4,}\/[A-Z]{3,5}\/[A-Z]{3}$/.test(code)) return J({ error: 'Invalid code.' }, 400)
    const files = Array.isArray(b.files) ? b.files.slice(0, 3) : []
    if (!files.length || files.some(f => !/^[\w .-]{1,60}\.pdf$/.test(f.name || '') || typeof f.content !== 'string' || f.content.length > 4000000)) return J({ error: 'Invalid files.' }, 400)
    const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=full_name,email&limit=1`, { headers: c.h })
    const rows = r.ok ? await r.json() : []
    if (!rows.length) return J({ error: 'Member not found.' }, 404)
    const note = esc(String(b.note || '').slice(0, 500)).replace(/\n/g, '<br>')
    const s = await send(c, { from: c.from, to: [rows[0].email], subject: 'Your updated LPFHRA documents', html: wrap(`<p>Dear ${esc(rows[0].full_name)},</p><p>${note || 'Your membership details have been updated.'}</p><p>Your member code is <b>${esc(code)}</b>. Your new ID card and certificate are attached. Please use them from now on. Anyone can check your ID card at the Foundation website.</p>`), attachments: files.map(f => ({ filename: f.name, content: f.content })) })
    return s.ok ? J({ ok: true }) : J({ error: 'The email could not be sent.' }, 502)
  }

  if (b.action === 'broadcast') {
    if (!(await adminOf(request, c))) return J({ error: 'Not allowed.' }, 403)
    const subject = String(b.subject || '').trim().slice(0, 150), msg = String(b.message || '').trim().slice(0, 5000)
    if (subject.length < 3 || msg.length < 3) return J({ error: 'Add a subject and a message.' }, 400)
    const q = b.activeOnly === false ? '' : '&status=eq.active'
    const r = await fetch(`${c.base}/rest/v1/members?select=email,full_name${q}&limit=2000`, { headers: c.h })
    const rows = r.ok ? await r.json() : []
    if (!rows.length) return J({ error: 'No members to send to.' }, 404)
    const html = m => wrap(`<p>Dear ${esc(m.full_name)},</p><p>${esc(msg).replace(/\n/g, '<br>')}</p>`)
    let sent = 0
    for (let i = 0; i < rows.length; i += 100) {
      const part = rows.slice(i, i + 100).map(m => ({ from: c.from, to: [m.email], subject, html: html(m) }))
      const s = await send(c, part, 'emails/batch')
      if (s.ok) sent += part.length
      if (i + 100 < rows.length) await new Promise(r => setTimeout(r, 700))
    }
    return J({ ok: true, sent, total: rows.length })
  }

  if (b.action === 'position') {
    if (!(await adminOf(request, c))) return J({ error: 'Not allowed.' }, 403)
    const code = String(b.code || '')
    if (!/^LPFHRA\/\d{4,}\/[A-Z]{3,5}\/[A-Z]{3}$/.test(code)) return J({ error: 'Invalid code.' }, 400)
    const r = await fetch(`${c.base}/rest/v1/members?code=eq.${encodeURIComponent(code)}&select=full_name,email,position&limit=1`, { headers: c.h })
    const rows = r.ok ? await r.json() : []
    if (!rows.length) return J({ error: 'Member not found.' }, 404)
    const link = `${new URL(request.url).origin}/id?code=${encodeURIComponent(code)}`
    const pos = rows[0].position ? `Your position is now: <b>${esc(rows[0].position)}</b>.` : 'Your position has been removed. You remain a member.'
    const s = await send(c, { from: c.from, to: [rows[0].email], subject: 'Your LPFHRA position has been updated', html: wrap(`<p>Dear ${esc(rows[0].full_name)},</p><p>${pos}</p><p>Your ID card and certificate now show this change. Open and download them here:</p><p><a href="${esc(link)}">${esc(link)}</a></p><p>Please use your updated ID card from now on.</p>`) })
    return s.ok ? J({ ok: true }) : J({ error: 'The email could not be sent.' }, 502)
  }
  return J({ error: 'Unknown action.' }, 400)
}
