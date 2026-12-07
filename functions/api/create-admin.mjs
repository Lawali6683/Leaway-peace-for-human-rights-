const url = process.env.SUPABASE_URL || 'https://obxohyigulzvccdybmyb.supabase.co'
const key = process.env.SUPABASE_SECRET_KEY
const password = process.env.ADMIN_PASSWORD
const emails = ['harunalawali5522@gmail.com', 'lawaliharuna943@gmail.com', 'leadwayhumanrights@gmail.com']

if (!key || !password) {
  console.error('Set SUPABASE_SECRET_KEY and ADMIN_PASSWORD first.')
  process.exit(1)
}

for (const email of emails) {
  const r = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, email_confirm: true })
  })
  console.log(email, r.ok ? 'created' : `skipped (${r.status})`)
}
