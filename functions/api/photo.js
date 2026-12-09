const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export async function onRequestPost({ request, env }) {
  const key = env.SUPABASE_SECRET_KEY
  if (!key) return J({ error: 'Server is not configured.' }, 500)
  const base = env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
  let b
  try { b = await request.json() } catch { return J({ error: 'Invalid request.' }, 400) }
  const img = String(b.image || '')
  if (!img.startsWith('/9j/') || img.length > 1300000 || !/^[A-Za-z0-9+/=]+$/.test(img)) return J({ error: 'The photo is not valid or is too large.' }, 400)
  const n = new Uint8Array(12)
  crypto.getRandomValues(n)
  const name = [...n].map(v => v.toString(16).padStart(2, '0')).join('') + '.jpg'
  const bin = Uint8Array.from(atob(img), ch => ch.charCodeAt(0))
  const r = await fetch(`${base}/storage/v1/object/member-photos/${name}`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'image/jpeg' }, body: bin })
  if (!r.ok) return J({ error: 'Could not save the photo.' }, 502)
  return J({ url: `${base}/storage/v1/object/public/member-photos/${name}` })
}
