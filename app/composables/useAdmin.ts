/**
 * Админка: браузерный клиент Supabase под сессией эксперта.
 * Все записи идут напрямую в БД — права проверяет RLS через yagya.is_admin()
 * (миграция 0004_admin.sql). service_role в браузер не попадает.
 */
import { createClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'

export const MEDIA_BUCKET = 'yagya-media'

function makeClient() {
  const pub = useRuntimeConfig().public
  if (!pub.supabaseUrl || !pub.supabaseKey) {
    throw new Error('Supabase не настроен: задайте SUPABASE_URL и SUPABASE_KEY в .env')
  }
  const direct = String(pub.supabaseUrl).startsWith('https://')
  // https-адрес Supabase — напрямую; http-адрес браузер с https-сайта не пустит,
  // тогда идём через свой домен (server/routes/supa)
  return createClient(direct ? pub.supabaseUrl as string : `${window.location.origin}/supa`, pub.supabaseKey as string, {
    db: { schema: pub.supabaseSchema as string },
    auth: { persistSession: true, storageKey: 'yagya-admin-auth' }
  })
}

let client: ReturnType<typeof makeClient> | null = null

export function useAdminDb() {
  client ??= makeClient()
  return client
}

export function useAdminAuth() {
  const session = useState<Session | null>('admin-session', () => null)
  const isAdmin = useState<boolean | null>('admin-is-admin', () => null)

  /** Подтягивает сессию из localStorage и проверяет, что пользователь в yagya.admins */
  async function refresh() {
    const db = useAdminDb()
    const { data } = await db.auth.getSession()
    session.value = data.session
    if (!data.session) {
      isAdmin.value = false
      return false
    }
    const { data: row } = await db.from('admins').select('user_id').eq('user_id', data.session.user.id).maybeSingle()
    isAdmin.value = !!row
    return isAdmin.value
  }

  async function signIn(email: string, password: string) {
    const { error } = await useAdminDb().auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Неверный email или пароль' : error.message)
    const ok = await refresh()
    if (!ok) {
      await signOut()
      throw new Error('У этого аккаунта нет доступа к админке')
    }
  }

  async function signOut() {
    await useAdminDb().auth.signOut()
    session.value = null
    isAdmin.value = false
  }

  return { session, isAdmin, refresh, signIn, signOut }
}

/** Загрузка файла в Storage → публичная ссылка */
export async function uploadMedia(file: File, folder = 'misc'): Promise<string> {
  const db = useAdminDb()
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await db.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type || undefined
  })
  if (error) throw new Error(`Не удалось загрузить файл: ${error.message}`)
  return db.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}

/** Тосты об успехе/ошибке для однотипных операций */
export function useAdminNotify() {
  const toast = useToast()
  return {
    ok: (title: string) => toast.add({ title, color: 'success', icon: 'i-lucide-check' }),
    fail: (e: unknown) => toast.add({
      title: 'Ошибка',
      description: e instanceof Error ? e.message : String((e as { message?: string })?.message || e),
      color: 'error',
      icon: 'i-lucide-triangle-alert'
    })
  }
}
