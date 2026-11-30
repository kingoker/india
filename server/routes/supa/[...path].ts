/**
 * Прокси браузер → Supabase для админки.
 * Сайт открыт по https, а self-hosted Supabase часто доступен только по http://host:8000 —
 * такие запросы браузер блокирует (mixed content, «Failed to fetch»). Админка ходит на
 * свой же домен (/supa/...), а сервер пересылает запрос в Supabase.
 * Пропускаем только Auth, REST и Storage.
 */
const ALLOWED = /^(auth|rest|storage)\/v1\//

export default defineEventHandler((event) => {
  const base = (useRuntimeConfig().public.supabaseUrl as string || '').replace(/\/$/, '')
  const path = getRouterParam(event, 'path') || ''
  if (!base) throw createError({ statusCode: 503, statusMessage: 'Supabase не настроен' })
  if (!ALLOWED.test(path)) throw createError({ statusCode: 404 })
  const query = getRequestURL(event).search
  return proxyRequest(event, `${base}/${path}${query}`)
})
