import { createClient } from '@supabase/supabase-js'

/** Серверный клиент Supabase в схеме проекта (service_role, если задан, иначе anon). null — БД не настроена. */
export function serverSupabase() {
  const config = useRuntimeConfig()
  const url = config.public.supabaseUrl as string
  const key = (config.supabaseServiceKey || config.public.supabaseKey) as string
  if (!url || !key) return null
  return createClient(url, key, {
    db: { schema: config.public.supabaseSchema as string },
    auth: { persistSession: false }
  })
}
