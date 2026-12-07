import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = 'https://obxohyigulzvccdybmyb.supabase.co'
const supabaseKey = 'sb_publishable_cs9nQo-tGpyBlQcP4PLW7A_AZ79tXE_'

export const supabase = createClient(supabaseUrl, supabaseKey)
