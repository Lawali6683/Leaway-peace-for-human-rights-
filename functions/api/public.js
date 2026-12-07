const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' } })

const Q = {
  posts: 'posts?select=id,kind,title,body,images,video_id,event_date,created_at&order=created_at.desc',
  partners: 'partners?select=id,name,logo_url,link&order=created_at.asc',
  finance: 'finance?select=id,type,amount,title,note,entry_date,created_at&order=entry_date.desc,created_at.desc',
  accounts: 'accounts?select=id,label,details&order=sort.asc,created_at.asc',
  offices: 'offices?select=id,country_code,country,state,title,name,phone,whatsapp,address&order=country.asc,state.asc'
}

export async function onRequestGet({ request, env }) {
  const key = env.SUPABASE_SECRET_KEY
  if (!key) return J({ error: 'Server is not configured.' }, 500)
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  const u = new URL(request.url), t = u.searchParams.get('type')
  if (!Q[t]) return J({ error: 'Unknown type.' }, 400)
  let url = `${base}/rest/v1/${Q[t]}`
  const k = u.searchParams.get('kind'), from = u.searchParams.get('from')
  if (t === 'posts' && ['support', 'event', 'award'].includes(k)) url += `&kind=eq.${k}`
  if (t === 'posts' && /^\d{4}-\d{2}-\d{2}$/.test(from || '')) url += `&created_at=gte.${from}`
  const max = t === 'finance' ? 2000 : 200
  url += `&limit=${Math.min(Math.max(parseInt(u.searchParams.get('limit')) || 50, 1), max)}`
  const r = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  if (!r.ok) return J({ error: 'Could not load.' }, 502)
  return J(await r.json())
}
